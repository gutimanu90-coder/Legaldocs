import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GraduationCap, Users, Clock, CheckCircle, ArrowRight } from "lucide-react";

export default function Cursos() {
  const courses = [
    {
      id: 1,
      title: "Derecho Laboral para Empresas",
      description: "Aprende las bases legales para gestionar recursos humanos y prevenir conflictos laborales.",
      duration: "8 horas",
      modules: 6,
      level: "Intermedio",
      price: 150000,
      highlights: [
        "Contratos de trabajo y tipos",
        "Despidos y finiquitos",
        "Prevención de conflictos",
        "Casos prácticos reales",
      ],
    },
    {
      id: 2,
      title: "Contratos Comerciales Efectivos",
      description: "Domina la redacción y negociación de contratos comerciales para proteger tu empresa.",
      duration: "6 horas",
      modules: 4,
      level: "Avanzado",
      price: 120000,
      highlights: [
        "Redacción de contratos",
        "Negociación efectiva",
        "Cláusulas de protección",
        "Casos de estudio",
      ],
    },
    {
      id: 3,
      title: "Compliance Legal Empresarial",
      description: "Implementa un sistema de cumplimiento normativo en tu organización.",
      duration: "10 horas",
      modules: 8,
      level: "Avanzado",
      price: 180000,
      highlights: [
        "Marco legal chileno",
        "Políticas de compliance",
        "Gestión de riesgos",
        "Auditorías internas",
      ],
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header cartItemCount={0} onCartClick={() => {}} />

      <main className="flex-1">
        <div className="w-full bg-gradient-to-br from-primary/5 via-background to-accent/5 py-16">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center space-y-4">
              <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-full mb-4">
                <GraduationCap className="h-8 w-8 text-primary" />
              </div>
              <h1 className="text-4xl font-bold lg:text-5xl" data-testid="text-courses-title">
                Cursos Empresariales
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                Capacita a tu equipo en aspectos legales clave para el éxito empresarial
              </p>
            </div>
          </div>
        </div>

        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <Card key={course.id} className="flex flex-col hover-elevate transition-all" data-testid={`card-course-${course.id}`}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <Badge variant="outline" data-testid={`badge-level-${course.id}`}>
                      {course.level}
                    </Badge>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>{course.duration}</span>
                    </div>
                  </div>
                  <CardTitle className="text-xl" data-testid={`text-course-title-${course.id}`}>
                    {course.title}
                  </CardTitle>
                  <CardDescription data-testid={`text-course-description-${course.id}`}>
                    {course.description}
                  </CardDescription>
                </CardHeader>

                <CardContent className="flex-1">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-sm">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">{course.modules} módulos</span>
                    </div>

                    <div className="space-y-2">
                      <p className="text-sm font-medium">Lo que aprenderás:</p>
                      <ul className="space-y-1">
                        {course.highlights.map((highlight, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm text-muted-foreground">
                            <CheckCircle className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                            <span>{highlight}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="flex flex-col gap-3 pt-6 border-t">
                  <div className="flex items-center justify-between w-full">
                    <div>
                      <p className="text-sm text-muted-foreground">Precio</p>
                      <p className="text-2xl font-mono font-bold" data-testid={`text-course-price-${course.id}`}>
                        ${course.price.toLocaleString('es-CL')} CLP
                      </p>
                    </div>
                  </div>
                  <Button className="w-full gap-2" data-testid={`button-enroll-${course.id}`}>
                    Solicitar Información
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>

          <div className="mt-16 bg-accent/10 border border-accent/20 rounded-lg p-8">
            <div className="max-w-3xl mx-auto text-center space-y-4">
              <h2 className="text-2xl font-bold">¿Cursos Personalizados?</h2>
              <p className="text-muted-foreground">
                Podemos diseñar cursos específicos para las necesidades de tu empresa. 
                Contáctanos para conocer más sobre nuestros programas in-house.
              </p>
              <Button size="lg" variant="default" data-testid="button-contact-custom-course">
                Contactar para Curso Personalizado
              </Button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
