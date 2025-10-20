import PDFDocument from "pdfkit";
import type { Template } from "@shared/schema";

export function generateTemplatePDF(template: Template, orderInfo: {
  customerName: string;
  customerEmail: string;
  orderId: string;
  purchaseDate: Date;
  customData?: Record<string, string>;
}): PDFDocument {
  const doc = new PDFDocument({
    size: "A4",
    margins: { top: 50, bottom: 50, left: 50, right: 50 },
  });

  // Add header
  doc
    .fontSize(20)
    .font("Helvetica-Bold")
    .text(template.name, { align: "center" });

  doc.moveDown();

  // Add metadata
  doc
    .fontSize(10)
    .font("Helvetica")
    .text(`Categoría: ${template.category}`, { align: "left" });

  doc
    .text(`Fecha de Compra: ${orderInfo.purchaseDate.toLocaleDateString("es-CL")}`, { align: "left" });

  doc
    .text(`Orden: ${orderInfo.orderId}`, { align: "left" });

  doc
    .text(`Cliente: ${orderInfo.customerName}`, { align: "left" });

  doc.moveDown();
  doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
  doc.moveDown();

  // Add description
  doc
    .fontSize(14)
    .font("Helvetica-Bold")
    .text("Descripción", { underline: true });

  doc.moveDown(0.5);

  doc
    .fontSize(11)
    .font("Helvetica")
    .text(template.description, { align: "justify" });

  doc.moveDown(2);

  // Add template content
  doc
    .fontSize(14)
    .font("Helvetica-Bold")
    .text("Contenido del Documento Legal", { underline: true });

  doc.moveDown(0.5);

  doc
    .fontSize(11)
    .font("Helvetica")
    .text(
      "Este es un documento de plantilla legal profesional. En un entorno de producción, " +
      "este contenido sería el texto legal completo con todas las cláusulas, términos y " +
      "condiciones específicas del tipo de contrato adquirido.",
      { align: "justify" }
    );

  doc.moveDown();

  doc.text(
    "El documento incluiría:",
    { align: "left" }
  );

  const sections = [
    "1. Introducción y partes involucradas",
    "2. Objeto del contrato",
    "3. Cláusulas principales",
    "4. Derechos y obligaciones de las partes",
    "5. Condiciones especiales",
    "6. Vigencia y terminación",
    "7. Resolución de conflictos",
    "8. Firma de las partes"
  ];

  doc.moveDown(0.5);
  sections.forEach(section => {
    doc.text(section, { indent: 20 });
  });

  doc.moveDown(2);

  // Add custom data if provided
  if (orderInfo.customData && Object.keys(orderInfo.customData).length > 0) {
    doc
      .fontSize(14)
      .font("Helvetica-Bold")
      .text("Datos Personalizados", { underline: true });

    doc.moveDown(0.5);

    const fieldLabels: Record<string, string> = {
      nombreCompleto: "Nombre Completo",
      rut: "RUT",
      domicilio: "Domicilio",
      profesion: "Profesión",
      estadoCivil: "Estado Civil",
      fechaDocumento: "Fecha del Documento",
      lugarFirma: "Lugar de Firma",
      observaciones: "Observaciones",
    };

    doc.fontSize(11).font("Helvetica");

    Object.entries(orderInfo.customData).forEach(([key, value]) => {
      if (value && value.trim()) {
        const label = fieldLabels[key] || key;
        doc.text(`${label}: ${value}`, { indent: 0 });
        doc.moveDown(0.3);
      }
    });

    doc.moveDown(1);
  }

  // Add footer
  doc
    .fontSize(9)
    .font("Helvetica")
    .text("_".repeat(80), { align: "center" });

  doc.moveDown(0.5);

  doc
    .text(
      "Este documento ha sido adquirido legalmente a través de LegalDocs Chile.",
      { align: "center" }
    );

  doc
    .text(
      "Para soporte técnico o consultas, contacte a: soporte@legaldocs.cl",
      { align: "center" }
    );

  return doc;
}
