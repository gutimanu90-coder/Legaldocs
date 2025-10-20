import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertBookingSchema, insertOrderSchema } from "@shared/schema";
import { generateTemplatePDF } from "./download-service";
import { MercadoPagoConfig, Preference, Payment } from "mercadopago";
import { setupAuth, isAuthenticated } from "./replitAuth";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup Replit Auth
  await setupAuth(app);

  // Auth endpoints
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });
  
  // Templates endpoints
  app.get("/api/templates", async (req, res) => {
    try {
      const templates = await storage.getTemplates();
      res.json(templates);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching templates: " + error.message });
    }
  });

  app.get("/api/templates/:id", async (req, res) => {
    try {
      const template = await storage.getTemplate(req.params.id);
      if (!template) {
        return res.status(404).json({ message: "Template not found" });
      }
      res.json(template);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching template: " + error.message });
    }
  });

  // Consultations endpoints
  app.get("/api/consultations", async (req, res) => {
    try {
      const consultations = await storage.getConsultations();
      res.json(consultations);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching consultations: " + error.message });
    }
  });

  app.get("/api/consultations/:id", async (req, res) => {
    try {
      const consultation = await storage.getConsultation(req.params.id);
      if (!consultation) {
        return res.status(404).json({ message: "Consultation not found" });
      }
      res.json(consultation);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching consultation: " + error.message });
    }
  });

  // Bookings endpoint
  app.post("/api/bookings", async (req, res) => {
    try {
      const validatedData = insertBookingSchema.parse(req.body);
      const booking = await storage.createBooking(validatedData);
      res.status(201).json(booking);
    } catch (error: any) {
      res.status(400).json({ message: "Error creating booking: " + error.message });
    }
  });

  app.get("/api/bookings", async (req, res) => {
    try {
      const bookings = await storage.getBookings();
      res.json(bookings);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching bookings: " + error.message });
    }
  });

  // Orders endpoints
  app.post("/api/orders", async (req, res) => {
    try {
      const validatedData = insertOrderSchema.parse(req.body);
      const order = await storage.createOrder(validatedData);
      res.status(201).json(order);
    } catch (error: any) {
      res.status(400).json({ message: "Error creating order: " + error.message });
    }
  });

  app.get("/api/orders/:id", async (req, res) => {
    try {
      const order = await storage.getOrder(req.params.id);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      res.json(order);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching order: " + error.message });
    }
  });

  // Mercado Pago integration
  const mpAccessToken = process.env.MP_ACCESS_TOKEN;
  
  if (!mpAccessToken) {
    throw new Error("MP_ACCESS_TOKEN is not configured. Please add it to environment secrets.");
  }

  const mercadoPagoClient = new MercadoPagoConfig({ 
    accessToken: mpAccessToken,
    options: {
      timeout: 5000,
    }
  });

  app.post("/api/create-payment", async (req: any, res) => {
    try {
      const { customerName, customerEmail, phone, items, purchaseType = "quick" } = req.body;

      if (!items || items.length === 0) {
        return res.status(400).json({ message: "Cart is empty" });
      }

      // Validate purchase type
      if (!["quick", "premium"].includes(purchaseType)) {
        return res.status(400).json({ message: "Invalid purchase type" });
      }

      // For premium purchases, user must be authenticated
      let userId = null;
      if (purchaseType === "premium") {
        if (!req.isAuthenticated()) {
          return res.status(401).json({ message: "Authentication required for premium purchases" });
        }
        userId = req.user.claims.sub;
      }

      // Server-side validation: recalculate total based on authoritative template pricing
      const PREMIUM_EXTRA_COST = 5000;
      let serverTotal = 0;
      const validatedItems = [];

      for (const item of items) {
        // Validate quantity: must be positive integer
        const quantity = Number(item.quantity);
        if (!Number.isInteger(quantity) || quantity < 1) {
          return res.status(400).json({ 
            message: `Invalid quantity for template ${item.id}: must be a positive integer` 
          });
        }

        const template = await storage.getTemplate(item.id);
        if (!template) {
          return res.status(400).json({ message: `Template ${item.id} not found` });
        }
        
        // Use server-side pricing with validated quantity
        const itemTotal = template.price * quantity;
        serverTotal += itemTotal;
        
        validatedItems.push({
          id: template.id,
          name: template.name,
          price: template.price,
          quantity: quantity,
        });
      }

      // Add premium cost if applicable
      if (purchaseType === "premium") {
        serverTotal += PREMIUM_EXTRA_COST * validatedItems.length;
      }

      // Create order with validated total
      const order = await storage.createOrder({
        userId,
        customerName,
        customerEmail,
        items: JSON.stringify(validatedItems),
        total: serverTotal,
        status: "pending",
        purchaseType,
      });

      // Create Mercado Pago preference
      const preference = new Preference(mercadoPagoClient);
      
      // Use HTTPS for Mercado Pago callbacks (required for production tokens)
      const host = req.get('host');
      // For production Mercado Pago tokens, we must use HTTPS
      // Only use HTTP if it's explicitly localhost and using a TEST token
      const isTestToken = mpAccessToken.startsWith('TEST-');
      const baseUrl = (host?.includes('localhost') && isTestToken) ? `http://${host}` : `https://${host}`;
      
      const preferenceData = {
        items: validatedItems.map(item => ({
          title: item.name,
          quantity: item.quantity,
          unit_price: item.price,
          currency_id: "CLP",
        })),
        payer: {
          name: customerName,
          email: customerEmail,
          phone: {
            number: phone,
          },
        },
        back_urls: {
          success: `${baseUrl}/api/payment-success`,
          failure: `${baseUrl}/api/payment-failure`,
          pending: `${baseUrl}/api/payment-pending`,
        },
        auto_return: "approved",
        external_reference: order.id,
        notification_url: `${baseUrl}/api/mercadopago-webhook`,
        statement_descriptor: "LegalDocs Chile",
      };

      const result = await preference.create({ body: preferenceData });

      // Update order with payment preference ID
      await storage.updateOrderStatus(order.id, "payment_initiated", result.id || "");

      res.json({
        preferenceId: result.id,
        initPoint: result.init_point,
        orderId: order.id,
      });
    } catch (error: any) {
      console.error("Error creating Mercado Pago preference:", error);
      res.status(500).json({ message: "Error creating payment: " + error.message });
    }
  });

  // Create payment for consultation booking
  app.post("/api/create-consultation-payment", async (req: any, res) => {
    try {
      const { consultationId, customerName, customerEmail, phone, date, time, serviceType, notes } = req.body;

      if (!consultationId) {
        return res.status(400).json({ message: "Consultation ID is required" });
      }

      // Get consultation to calculate price
      const consultation = await storage.getConsultation(consultationId);
      if (!consultation) {
        return res.status(400).json({ message: "Consultation not found" });
      }

      // Calculate total (1 hour of consultation)
      const total = consultation.hourlyRate;

      // Create order for consultation with booking data in items
      const orderItems = {
        consultation: {
          id: consultationId,
          name: `Consulta con ${consultation.consultantName}`,
          hourlyRate: consultation.hourlyRate,
        },
        bookingData: {
          consultationId,
          customerName,
          customerEmail,
          date,
          time,
          serviceType,
          notes,
        },
      };

      const order = await storage.createOrder({
        userId: null, // Consultations don't require user login initially
        customerName,
        customerEmail,
        items: JSON.stringify(orderItems),
        total,
        status: "pending",
        purchaseType: "quick", // Consultations use quick purchase flow
        itemType: "consultation",
      });

      // Create Mercado Pago preference
      const preference = new Preference(mercadoPagoClient);
      
      const host = req.get('host');
      const isTestToken = mpAccessToken.startsWith('TEST-');
      const baseUrl = (host?.includes('localhost') && isTestToken) ? `http://${host}` : `https://${host}`;
      
      const preferenceData = {
        items: [{
          title: `Asesoría Legal - ${consultation.consultantName}`,
          quantity: 1,
          unit_price: consultation.hourlyRate,
          currency_id: "CLP",
        }],
        payer: {
          name: customerName,
          email: customerEmail,
          phone: {
            number: phone,
          },
        },
        back_urls: {
          success: `${baseUrl}/api/consultation-payment-success`,
          failure: `${baseUrl}/api/payment-failure`,
          pending: `${baseUrl}/api/payment-pending`,
        },
        auto_return: "approved",
        external_reference: order.id,
        notification_url: `${baseUrl}/api/mercadopago-webhook`,
        statement_descriptor: "LegalDocs Chile",
      };

      const result = await preference.create({ body: preferenceData });

      // Update order with payment preference ID
      await storage.updateOrderStatus(order.id, "payment_initiated", result.id || "");

      res.json({
        preferenceId: result.id,
        initPoint: result.init_point,
        orderId: order.id,
      });
    } catch (error: any) {
      console.error("Error creating consultation payment:", error);
      res.status(500).json({ message: "Error creating consultation payment: " + error.message });
    }
  });

  // Consultation payment success callback
  app.get("/api/consultation-payment-success", async (req, res) => {
    try {
      const { external_reference, payment_id } = req.query;

      if (!external_reference || typeof external_reference !== 'string') {
        return res.redirect(`/consultas?error=invalid_reference`);
      }

      if (!payment_id || typeof payment_id !== 'string') {
        return res.redirect(`/consultas?error=invalid_payment_id`);
      }

      const orderId = external_reference;
      const order = await storage.getOrder(orderId);

      if (!order) {
        return res.redirect(`/consultas?error=order_not_found`);
      }

      // Verify payment with Mercado Pago
      const paymentClient = new Payment(mercadoPagoClient);
      const payment = await paymentClient.get({ id: payment_id });

      if (payment.status !== "approved") {
        console.error(`Payment ${payment_id} is not approved. Status: ${payment.status}`);
        return res.redirect(`/consultas?error=payment_not_approved&status=${payment.status}`);
      }

      if (payment.transaction_amount !== order.total) {
        console.error(`Payment amount mismatch. Expected: ${order.total}, Got: ${payment.transaction_amount}`);
        return res.redirect(`/consultas?error=amount_mismatch`);
      }

      if (payment.external_reference !== orderId) {
        console.error(`External reference mismatch. Expected: ${orderId}, Got: ${payment.external_reference}`);
        return res.redirect(`/consultas?error=reference_mismatch`);
      }

      // Payment verified - extract booking data from order items
      const orderItems = JSON.parse(order.items);
      const bookingData = orderItems.bookingData;

      if (!bookingData) {
        console.error("No booking data found in order items");
        return res.redirect(`/consultas?error=invalid_booking_data`);
      }

      // Create booking with data from order
      const booking = await storage.createBooking({
        ...bookingData,
        orderId: order.id,
        status: "confirmed",
      });

      // Mark order as completed
      await storage.updateOrderStatus(orderId, "completed", payment_id);

      // Redirect to consultations page with success message
      res.redirect(`/consultas?success=true&bookingId=${booking.id}`);
    } catch (error: any) {
      console.error("Error in consultation payment success:", error);
      res.redirect(`/consultas?error=payment_error`);
    }
  });

  // Mercado Pago success callback
  app.get("/api/payment-success", async (req, res) => {
    try {
      const { external_reference, payment_id, status } = req.query;

      if (!external_reference || typeof external_reference !== 'string') {
        return res.redirect(`/?error=invalid_reference`);
      }

      if (!payment_id || typeof payment_id !== 'string') {
        return res.redirect(`/?error=invalid_payment_id`);
      }

      const orderId = external_reference;
      const order = await storage.getOrder(orderId);

      if (!order) {
        return res.redirect(`/?error=order_not_found`);
      }

      // CRITICAL: Verify payment with Mercado Pago before completing order
      const paymentClient = new Payment(mercadoPagoClient);
      const payment = await paymentClient.get({ id: payment_id });

      // Verify payment is approved
      if (payment.status !== "approved") {
        console.error(`Payment ${payment_id} is not approved. Status: ${payment.status}`);
        return res.redirect(`/?error=payment_not_approved&status=${payment.status}`);
      }

      // Verify payment amount matches order total
      if (payment.transaction_amount !== order.total) {
        console.error(`Payment amount mismatch. Expected: ${order.total}, Got: ${payment.transaction_amount}`);
        return res.redirect(`/?error=amount_mismatch`);
      }

      // Verify external reference matches
      if (payment.external_reference !== orderId) {
        console.error(`External reference mismatch. Expected: ${orderId}, Got: ${payment.external_reference}`);
        return res.redirect(`/?error=reference_mismatch`);
      }

      // All validations passed - mark order as completed
      await storage.updateOrderStatus(orderId, "completed", payment_id);

      // If premium purchase, create user templates
      if (order.purchaseType === "premium" && order.userId) {
        const items = JSON.parse(order.items);
        for (const item of items) {
          await storage.createUserTemplate({
            userId: order.userId,
            templateId: item.id,
            orderId: order.id,
          });
        }
      }

      // Redirect to order confirmation page
      res.redirect(`/order/${orderId}`);
    } catch (error: any) {
      console.error("Error in payment success:", error);
      res.redirect(`/?error=payment_error`);
    }
  });

  // Mercado Pago failure callback
  app.get("/api/payment-failure", async (req, res) => {
    try {
      const { external_reference } = req.query;
      
      if (external_reference && typeof external_reference === 'string') {
        await storage.updateOrderStatus(external_reference, "failed", "");
      }

      res.redirect(`/?error=payment_failed`);
    } catch (error: any) {
      console.error("Error in payment failure:", error);
      res.redirect(`/?error=payment_error`);
    }
  });

  // Mercado Pago pending callback
  app.get("/api/payment-pending", async (req, res) => {
    try {
      const { external_reference } = req.query;
      
      if (external_reference && typeof external_reference === 'string') {
        await storage.updateOrderStatus(external_reference, "pending", "");
      }

      res.redirect(`/?status=payment_pending`);
    } catch (error: any) {
      console.error("Error in payment pending:", error);
      res.redirect(`/?error=payment_error`);
    }
  });

  // Mercado Pago webhook (IPN notifications)
  app.post("/api/mercadopago-webhook", async (req, res) => {
    try {
      const { type, data, action } = req.body;

      console.log("Webhook received:", JSON.stringify(req.body, null, 2));

      // Always respond 200 to acknowledge receipt
      res.sendStatus(200);

      if (type === "payment") {
        const paymentId = data.id;
        
        try {
          // Fetch payment details from Mercado Pago
          const paymentClient = new Payment(mercadoPagoClient);
          const payment = await paymentClient.get({ id: paymentId });

          if (!payment.external_reference) {
            console.error(`Payment ${paymentId} has no external_reference`);
            return;
          }

          const orderId = payment.external_reference;
          const order = await storage.getOrder(orderId);

          if (!order) {
            console.error(`Order ${orderId} not found for payment ${paymentId}`);
            return;
          }

          // Update order status based on payment status
          if (payment.status === "approved") {
            // Verify amount matches
            if (payment.transaction_amount === order.total) {
              await storage.updateOrderStatus(orderId, "completed", paymentId);
              
              // If premium purchase, create user templates
              if (order.purchaseType === "premium" && order.userId) {
                const items = JSON.parse(order.items);
                for (const item of items) {
                  await storage.createUserTemplate({
                    userId: order.userId,
                    templateId: item.id,
                    orderId: order.id,
                  });
                }
              }
              
              console.log(`Order ${orderId} marked as completed via webhook`);
            } else {
              console.error(`Payment amount mismatch for order ${orderId}. Expected: ${order.total}, Got: ${payment.transaction_amount}`);
            }
          } else if (payment.status === "rejected" || payment.status === "cancelled") {
            await storage.updateOrderStatus(orderId, "failed", paymentId);
            console.log(`Order ${orderId} marked as failed via webhook`);
          } else if (payment.status === "pending" || payment.status === "in_process") {
            await storage.updateOrderStatus(orderId, "pending", paymentId);
            console.log(`Order ${orderId} marked as pending via webhook`);
          }
        } catch (error: any) {
          console.error(`Error processing payment webhook ${paymentId}:`, error);
        }
      }
    } catch (error: any) {
      console.error("Error in webhook:", error);
    }
  });

  app.get("/api/payment-status/:orderId", async (req, res) => {
    try {
      const order = await storage.getOrder(req.params.orderId);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      res.json({
        orderId: order.id,
        status: order.status,
        total: order.total,
      });
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching payment status: " + error.message });
    }
  });

  // Cart endpoints
  app.get("/api/cart", async (req, res) => {
    try {
      const cartItems = await storage.getCartItems();
      res.json(cartItems);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching cart: " + error.message });
    }
  });

  app.post("/api/cart", async (req, res) => {
    try {
      const item = await storage.addCartItem(req.body);
      res.status(201).json(item);
    } catch (error: any) {
      res.status(400).json({ message: "Error adding to cart: " + error.message });
    }
  });

  app.delete("/api/cart/:id", async (req, res) => {
    try {
      await storage.removeCartItem(req.params.id);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ message: "Error removing from cart: " + error.message });
    }
  });

  app.delete("/api/cart", async (req, res) => {
    try {
      await storage.clearCart();
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ message: "Error clearing cart: " + error.message });
    }
  });

  // User templates endpoints
  app.get("/api/user/templates", async (req: any, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Authentication required" });
      }

      const userId = req.user.claims.sub;
      const userTemplates = await storage.getUserTemplates(userId);
      res.json(userTemplates);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching user templates: " + error.message });
    }
  });

  // Template data endpoints
  app.get("/api/template-data/:userTemplateId", async (req: any, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Authentication required" });
      }

      const { userTemplateId } = req.params;
      const userId = req.user.claims.sub;

      // Verify ownership
      const userTemplates = await storage.getUserTemplates(userId);
      const userTemplate = userTemplates.find(ut => ut.id === userTemplateId);

      if (!userTemplate) {
        return res.status(403).json({ message: "Access denied to this template" });
      }

      const templateData = await storage.getTemplateData(userTemplateId);
      res.json(templateData);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching template data: " + error.message });
    }
  });

  app.post("/api/template-data", async (req: any, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Authentication required" });
      }

      const dataArray = req.body;
      
      if (!Array.isArray(dataArray)) {
        return res.status(400).json({ message: "Expected array of template data" });
      }

      const userId = req.user.claims.sub;

      // Verify ownership of the first userTemplateId (all should be the same)
      if (dataArray.length > 0) {
        const userTemplateId = dataArray[0].userTemplateId;
        const userTemplates = await storage.getUserTemplates(userId);
        const userTemplate = userTemplates.find(ut => ut.id === userTemplateId);

        if (!userTemplate) {
          return res.status(403).json({ message: "Access denied to this template" });
        }
      }

      const results = [];
      for (const data of dataArray) {
        const saved = await storage.saveTemplateData(data);
        results.push(saved);
      }

      res.json(results);
    } catch (error: any) {
      res.status(500).json({ message: "Error saving template data: " + error.message });
    }
  });

  // Download endpoints
  app.get("/api/download/:orderId/:templateId", async (req, res) => {
    try {
      const { orderId, templateId } = req.params;
      
      // Verify order exists and is completed
      const order = await storage.getOrder(orderId);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }

      if (order.status !== "completed") {
        return res.status(403).json({ message: "Order must be completed to download templates" });
      }

      // Verify template is in the order
      const orderItems = JSON.parse(order.items);
      const templateInOrder = orderItems.find((item: any) => item.id === templateId);
      if (!templateInOrder) {
        return res.status(403).json({ message: "Template not found in this order" });
      }

      // Get template details
      const template = await storage.getTemplate(templateId);
      if (!template) {
        return res.status(404).json({ message: "Template not found" });
      }

      // Generate PDF
      const pdf = generateTemplatePDF(template, {
        customerName: order.customerName,
        customerEmail: order.customerEmail,
        orderId: order.id,
        purchaseDate: order.createdAt || new Date(),
      });

      // Set response headers
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${template.name.replace(/[^a-zA-Z0-9]/g, "_")}.pdf"`
      );

      // Pipe PDF to response
      pdf.pipe(res);
      pdf.end();
    } catch (error: any) {
      res.status(500).json({ message: "Error generating download: " + error.message });
    }
  });

  // Download custom PDF with user data
  app.get("/api/download-custom/:userTemplateId", async (req: any, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Authentication required" });
      }

      const { userTemplateId } = req.params;
      const userId = req.user.claims.sub;

      // Get user template and verify ownership
      const userTemplates = await storage.getUserTemplates(userId);
      const userTemplate = userTemplates.find(ut => ut.id === userTemplateId);

      if (!userTemplate) {
        return res.status(404).json({ message: "Template not found or access denied" });
      }

      // Get saved template data
      const savedData = await storage.getTemplateData(userTemplateId);
      const customData: Record<string, string> = {};
      savedData.forEach(item => {
        customData[item.fieldName] = item.fieldValue;
      });

      // Generate PDF with custom data
      const pdf = generateTemplatePDF(userTemplate.template, {
        customerName: customData.nombreCompleto || req.user.name || "Usuario",
        customerEmail: req.user.email,
        orderId: userTemplate.orderId || "",
        purchaseDate: userTemplate.purchasedAt || new Date(),
        customData,
      });

      // Set response headers
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${userTemplate.template.name.replace(/[^a-zA-Z0-9]/g, "_")}_personalizado.pdf"`
      );

      // Pipe PDF to response
      pdf.pipe(res);
      pdf.end();
    } catch (error: any) {
      res.status(500).json({ message: "Error generating custom download: " + error.message });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
