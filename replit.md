# Legal Templates & Consultations Platform

## Project Overview
Professional web platform for selling legal contract templates and scheduling legal consultations in the Chilean/Latin American market. Features instant digital delivery, secure payments via Mercado Pago, and comprehensive booking system.

## Recent Changes (Last Updated: October 16, 2025)

### ✅ Completed Features

0. **Navegación Actualizada en Header** (Oct 16) 🆕
   - Botón "Categorías" renombrado a "Tipos de Contrato" con ícono de documento
   - Botón "Consultorías" con ícono de calendario (antes "Agendar Consulta")
   - Nuevo botón "Cursos Empresas" con ícono de graduación
   - Los tres botones tienen estructura y estilo consistente
   - Navegación más clara y descriptiva para usuarios

0.1. **Sección de Servicios en Home** (Oct 16) 🆕
   - Nueva sección "Nuestros Servicios" debajo del banner hero
   - Tres cards destacadas mostrando las áreas principales:
     * **Plantillas Legales**: 50+ contratos, descarga inmediata, editor online
     * **Consultorías Legales**: Videollamadas, abogados certificados, agenda flexible
     * **Cursos Empresariales**: Capacitación online/presencial, certificación profesional
   - Cada card con ícono distintivo, descripción y botón de acción
   - Navegación directa a cada sección del sitio

1. **Two-Tier Purchase System** (Oct 16) 🆕
   - **Compra Rápida (Quick)**: No account required, instant PDF/DOCX download of blank templates
   - **Compra Premium**: Requires authentication, includes online document editor (+$5,000 CLP per template)
   - Checkout UI updated with purchase type selector showing benefits of each option
   - Backend validates purchase type and creates userTemplate associations for premium purchases
   - Premium purchases require authentication before payment processing

2. **User Authentication & Account System** (Oct 16) 🆕
   - Integrated Replit Auth (supports Google, GitHub, email/password login)
   - Users table with profile information
   - Session management for persistent login
   - Protected routes for premium features
   - User menu in header with login/logout and account access

3. **Document Editor for Premium Users** (Oct 16) 🆕
   - "Mis Plantillas" page showing purchased premium templates
   - Full-featured document editor with customizable fields:
     * Nombre Completo, RUT, Domicilio
     * Profesión, Estado Civil, Fecha del Documento
     * Lugar de Firma, Observaciones Adicionales
   - Auto-save functionality with database persistence
   - Upsert logic ensures data integrity (unique constraint on userTemplateId + fieldName)
   - Personalized PDF download with custom user data
   - Security: Server-side ownership validation for all template operations

4. **PostgreSQL Database Migration** (Oct 16)
   - Migrated from in-memory storage to PostgreSQL with Drizzle ORM
   - Seeded database with 9 legal templates and 3 consultation services
   - Extended schema with users, userTemplates, and templateData tables
   - All CRUD operations working with persistent storage

5. **Digital Template Delivery System** (Oct 16)
   - PDF generation using pdfkit for purchased templates
   - Customized PDF generation with user-specific data for premium purchases
   - Secure download endpoint with order verification
   - Order confirmation page with download links
   - Downloads only available for completed orders

6. **Mercado Pago Payment Integration** (Oct 16)
   - Replaced WebPay Plus with Mercado Pago (user preference for Latin American market)
   - Complete payment verification with security checks:
     * Verifies payment status is "approved"
     * Validates payment amount matches order total
     * Confirms external_reference matches order ID
   - Webhook handler for IPN notifications
   - Handles success/failure/pending payment states
   - Fail-fast validation if MP_ACCESS_TOKEN is missing
   - Supports both quick and premium purchase types with proper pricing

7. **Direct Premium Purchase Buttons** (Oct 16) 🆕
   - "Comprar con Editor" button on template cards for quick access to premium features
   - Template detail pages show clear comparison between Compra Rápida and Compra Premium
   - Direct premium purchase flow: click button → auto-select premium in checkout → authenticate → pay
   - Checkout page detects `premium=true` URL parameter and pre-selects premium option
   - Visual highlighting of premium benefits (online editor, unlimited downloads, custom fields)

8. **Consultation Payment System** (Oct 16) 🆕
   - Full payment-before-booking flow for legal consultations
   - User selects date/time, fills contact info → pays via Mercado Pago → booking confirmed
   - Backend creates order with itemType="consultation" storing booking data in order.items JSON
   - Secure callback system: booking data stored in order, retrieved after payment verification
   - Phone field added to consultation booking form
   - Success/error handling with user-friendly toast messages
   - Database integration: bookings linked to orders via orderId field
   - Price display in booking dialog showing consultation hourly rate

9. **Página de Cursos Empresariales** (Oct 16) 🆕
   - Nueva sección dedicada a cursos de capacitación legal para empresas
   - 3 cursos iniciales: Derecho Laboral, Contratos Comerciales, Compliance Legal
   - Información detallada: duración, módulos, nivel, precio, contenido
   - Sistema de solicitud de información para cursos
   - Opción de cursos personalizados in-house
   - Accesible desde el header con botón "Cursos Empresas"

### 🔧 Technical Architecture

**Backend:**
- Express.js server with TypeScript
- PostgreSQL database with Drizzle ORM
- Mercado Pago SDK for payment processing (production-ready with APP_USR token)
- PDFKit for document generation
- Session management ready for authentication
- HTTPS enforcement for payment callbacks

**Frontend:**
- React with TypeScript
- Wouter for routing
- TanStack Query for data fetching
- Shadcn UI components with Tailwind CSS
- Context API for cart management

**Database Schema:**
- `templates` - Legal document templates with categories and pricing
- `consultations` - Legal consultation services
- `orders` - Purchase orders with items, payment tracking, and purchaseType (quick/premium)
- `bookings` - Consultation appointments
- `users` - User accounts from Replit Auth (id, email, name, profile info)
- `user_templates` - Links users to purchased premium templates (userId, templateId, orderId)
- `template_data` - Stores customized field values for user templates (unique constraint on userTemplateId + fieldName)
- `cart_items` - Shopping cart (currently unused, using context instead)
- `sessions` - Express session storage for authentication

### 💰 Payment Flow

**Quick Purchase (No Authentication):**
1. User adds templates to cart
2. Proceeds to checkout and selects "Compra Rápida"
3. Fills contact information (name, email, phone)
4. Backend creates order with server-side price validation
5. Creates Mercado Pago preference and redirects to checkout
6. After payment, Mercado Pago redirects to success callback
7. Backend verifies payment with Mercado Pago API before completing order
8. User receives download links for blank templates on order confirmation page

**Premium Purchase (Requires Authentication):**
1. User adds templates to cart
2. Proceeds to checkout and selects "Compra Premium" (+$5,000 CLP per template)
3. Fills contact information
4. If not logged in, redirected to Replit Auth login page
5. After authentication, payment flow continues
6. Backend creates order with premium pricing and userId
7. Creates Mercado Pago preference and redirects to checkout
8. After successful payment, backend:
   - Verifies payment with Mercado Pago API
   - Creates userTemplate records linking user to purchased templates
   - Marks order as completed
9. User can access templates from "Mis Plantillas" page
10. User can edit templates in the document editor and download customized PDFs

**Consultation Booking (Payment Required):**
1. User navigates to `/consultas` and selects a consultant
2. Clicks "Reservar Consulta" to open booking dialog
3. Selects service type, date, time, and fills contact info (name, email, phone, notes)
4. Reviews total price displayed in booking dialog
5. Clicks "Proceder al Pago" button
6. Backend:
   - Creates order with itemType="consultation"
   - Stores booking data (date, time, serviceType, notes) in order.items JSON
   - Generates Mercado Pago preference with simple back_urls (no query params)
7. User redirects to Mercado Pago checkout
8. After payment approval:
   - Mercado Pago redirects to `/api/consultation-payment-success?external_reference=ORDER_ID&payment_id=PAYMENT_ID`
   - Backend verifies payment with Mercado Pago API
   - Retrieves booking data from order.items
   - Creates booking record with orderId and status="confirmed"
   - Marks order as completed
9. User redirects to `/consultas?success=true&bookingId=X` with success message
10. Booking confirmation displayed via toast notification

### 🔒 Security Measures
- Server-side price recalculation (never trust client)
- Quantity validation (must be positive integers)
- Payment verification with Mercado Pago API
- Amount, status, and reference validation before order completion
- Order verification before allowing template downloads
- Token verification for all payment callbacks

### 🎨 Design Guidelines
- **Colors:** Deep Navy Blue (220 45% 20%) and Professional Teal (180 35% 45%)
- **Typography:** Inter font for UI, JetBrains Mono for pricing
- **Theme:** Professional legal aesthetic that builds trust
- **Responsive:** Mobile-first design with Tailwind CSS

### 📦 Environment Variables
Required secrets (configured in Replit):
- `MP_ACCESS_TOKEN` - Mercado Pago access token (test or production)
- `DATABASE_URL` - PostgreSQL connection string
- `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD`, `PGDATABASE` - Database credentials
- `SESSION_SECRET` - Session encryption key

### 🧪 Testing Guide (Pending User Testing)

**Quick Purchase Flow (No Login Required):**
1. Navigate to homepage and add a template to cart
2. Click cart icon and "Finalizar Compra"
3. Select "Compra Rápida" (default)
4. Fill contact info: name, email, phone
5. Click "Proceder al Pago"
6. Should NOT redirect to login (quick purchases don't need auth)

**Premium Purchase Flow (Requires Login):**
1. Navigate to homepage and add a template to cart
2. Click cart icon and "Finalizar Compra"
3. Select "Compra Premium" (note: +$5,000 per template)
4. Fill contact info
5. Click "Proceder al Pago" → Redirects to Replit Auth login
6. Login with Google/GitHub/Email
7. Complete Mercado Pago test payment:
   - Login with test buyer account (comprador)
   - Use test card: 5031 7557 3453 0604, CVV: 123, Expiry: 11/25
8. After successful payment, verify order confirmation
9. Click user menu (top right) → "Mis Plantillas"
10. Click "Editar" on purchased template
11. Fill custom fields (name, RUT, address, etc.)
12. Click "Guardar Cambios" → Verify success toast
13. Refresh page → Verify data persists
14. Click "Descargar PDF" → Verify customized PDF downloads

**Consultation Booking Flow (Tested with Playwright):** ✅
1. Navigate to `/consultas`
2. Click "Reservar Consulta" on any consultant card
3. Select service type (e.g., "Asesoría General")
4. Select a future date from the calendar
5. Select available time (e.g., "09:00")
6. Fill contact info: name, email, phone, notes
7. Verify total price is displayed correctly
8. Click "Proceder al Pago" → Redirects to Mercado Pago checkout
9. Complete Mercado Pago test payment
10. After successful payment, verify redirect to `/consultas?success=true&bookingId=X`
11. Verify success toast notification appears

**Security Test (Should Fail):**
- Try to access `/editor/{userTemplateId}` with another user's template ID
- Should return 403 Forbidden

### 🚀 Next Steps (Priority Order)
1. ✅ ~~Build user authentication~~ (Completed)
2. ✅ ~~Create user dashboard with purchase history~~ (Completed as "Mis Plantillas")
3. ✅ ~~Build template customization tool~~ (Completed as document editor)
4. ✅ ~~Add direct premium purchase buttons~~ (Completed)
5. ✅ ~~Implement consultation payment system~~ (Completed)
6. Add email notification system for order confirmations
7. Implement video consultation integration
8. Add consultant profiles with reviews
9. Create admin dashboard
10. Add DOCX download format (currently only PDF)

## Project Structure
```
├── client/
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── contexts/      # Cart context
│   │   ├── pages/         # Route pages
│   │   └── lib/           # Utilities
├── server/
│   ├── routes.ts          # API endpoints
│   ├── storage.ts         # Database layer
│   ├── db.ts              # Database connection
│   ├── download-service.ts # PDF generation
│   └── seed.ts            # Database seeding
└── shared/
    └── schema.ts          # Shared types and Drizzle schema
```

## User Preferences
- **Payment Provider:** Mercado Pago (Latin American market preference)
- **Language:** Spanish (Chilean market)
- **Currency:** CLP (Chilean Pesos)
