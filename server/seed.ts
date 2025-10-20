import { db } from "./db";
import { templates, consultations } from "@shared/schema";

async function seed() {
  console.log("Seeding database...");

  // Check if templates already exist
  const existingTemplates = await db.select().from(templates);
  if (existingTemplates.length > 0) {
    console.log("Database already seeded. Skipping...");
    return;
  }

  // Seed templates
  const sampleTemplates = [
    {
      name: "Contrato de Trabajo Indefinido",
      category: "Laboral",
      description: "Plantilla completa para contrato de trabajo a plazo indefinido, incluye todas las cláusulas legales necesarias según la legislación chilena.",
      price: 15000,
      formats: ["PDF", "DOCX"],
    },
    {
      name: "Contrato de Arrendamiento Habitacional",
      category: "Inmobiliario",
      description: "Contrato de arriendo para viviendas con todas las cláusulas de la Ley de Arrendamiento vigente en Chile.",
      price: 18000,
      formats: ["PDF", "DOCX"],
    },
    {
      name: "Contrato de Prestación de Servicios",
      category: "Empresarial",
      description: "Modelo profesional para formalizar servicios profesionales entre empresas o personas naturales.",
      price: 20000,
      formats: ["PDF", "DOCX", "ODT"],
    },
    {
      name: "Contrato de Compraventa",
      category: "Civil",
      description: "Plantilla estándar para compraventa de bienes muebles e inmuebles con garantías legales.",
      price: 16000,
      formats: ["PDF", "DOCX"],
    },
    {
      name: "Contrato de Sociedad Limitada",
      category: "Empresarial",
      description: "Estatutos completos para constituir una Sociedad de Responsabilidad Limitada en Chile.",
      price: 35000,
      formats: ["PDF", "DOCX"],
    },
    {
      name: "Finiquito Laboral",
      category: "Laboral",
      description: "Documento de finiquito con liquidación de haberes según legislación laboral chilena.",
      price: 12000,
      formats: ["PDF", "DOCX"],
    },
    {
      name: "Contrato de Confidencialidad (NDA)",
      category: "Empresarial",
      description: "Acuerdo de confidencialidad bilateral para proteger información sensible empresarial.",
      price: 14000,
      formats: ["PDF", "DOCX"],
    },
    {
      name: "Poder Notarial Simple",
      category: "Civil",
      description: "Mandato o poder simple para realizar trámites específicos ante instituciones.",
      price: 10000,
      formats: ["PDF", "DOCX"],
    },
    {
      name: "Contrato de Compraventa de Vehículo",
      category: "Comercial",
      description: "Contrato especializado para la venta de vehículos motorizados con transferencia de dominio.",
      price: 13000,
      formats: ["PDF", "DOCX"],
    },
  ];

  await db.insert(templates).values(sampleTemplates);
  console.log(`Inserted ${sampleTemplates.length} templates`);

  // Seed consultations
  const sampleConsultations = [
    {
      consultantName: "María González Ruiz",
      specialty: "Derecho Laboral",
      rating: 5,
      hourlyRate: 45000,
      availableDays: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"],
      availableHours: ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"],
    },
    {
      consultantName: "Carlos Mendoza Silva",
      specialty: "Derecho Inmobiliario",
      rating: 5,
      hourlyRate: 50000,
      availableDays: ["Lunes", "Miércoles", "Viernes"],
      availableHours: ["10:00", "11:00", "15:00", "16:00", "17:00"],
    },
    {
      consultantName: "Patricia Vega Morales",
      specialty: "Derecho Empresarial",
      rating: 5,
      hourlyRate: 55000,
      availableDays: ["Martes", "Jueves"],
      availableHours: ["09:00", "10:00", "14:00", "15:00"],
    },
  ];

  await db.insert(consultations).values(sampleConsultations);
  console.log(`Inserted ${sampleConsultations.length} consultations`);

  console.log("Database seeding completed!");
}

seed()
  .catch((error) => {
    console.error("Error seeding database:", error);
    process.exit(1);
  })
  .finally(() => {
    process.exit(0);
  });
