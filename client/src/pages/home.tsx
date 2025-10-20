import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { TemplateCard } from "@/components/template-card";
import { TrustSection } from "@/components/trust-section";
import { Footer } from "@/components/footer";
import { CartSheet } from "@/components/cart-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, FileText, Calendar, GraduationCap, ArrowRight } from "lucide-react";
import type { Template } from "@shared/schema";
import { useCart } from "@/contexts/cart-context";

export default function Home() {
  const [cartOpen, setCartOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [, setLocation] = useLocation();
  const { items: cartItems, addItem: addToCart, removeItem: removeFromCart, itemCount } = useCart();

  const { data: templates, isLoading } = useQuery<Template[]>({
    queryKey: ["/api/templates"],
  });

  const filteredTemplates = templates?.filter(template => {
    const matchesSearch = !searchQuery || 
      template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || template.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = Array.from(new Set(templates?.map(t => t.category) || []));

  return (
    <div className="min-h-screen flex flex-col">
      <Header 
        cartItemCount={itemCount}
        onCartClick={() => setCartOpen(true)}
      />
      
      <main className="flex-1">
        <Hero />

        <section className="w-full py-16 bg-background">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center space-y-4 mb-12">
              <h2 className="text-3xl font-semibold text-foreground lg:text-4xl">
                Nuestros Servicios
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                Soluciones legales completas para empresas y profesionales
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
              <Card className="hover-elevate transition-all" data-testid="card-service-templates">
                <CardHeader>
                  <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-full mb-4 w-fit">
                    <FileText className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle>Plantillas Legales</CardTitle>
                  <CardDescription>
                    Contratos profesionales listos para usar, personalizables y validados por expertos
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Más de 50 plantillas disponibles</li>
                    <li>• Descarga inmediata en PDF/DOCX</li>
                    <li>• Editor online incluido (premium)</li>
                    <li>• Actualizadas con legislación vigente</li>
                  </ul>
                </CardContent>
                <CardFooter>
                  <Button className="w-full gap-2" onClick={() => {
                    document.getElementById('plantillas')?.scrollIntoView({ behavior: 'smooth' });
                  }} data-testid="button-view-templates">
                    Ver Plantillas
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </CardFooter>
              </Card>

              <Card className="hover-elevate transition-all" data-testid="card-service-consultations">
                <CardHeader>
                  <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-full mb-4 w-fit">
                    <Calendar className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle>Consultorías Legales</CardTitle>
                  <CardDescription>
                    Asesoría personalizada con abogados especializados en diferentes áreas del derecho
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Consultas por videollamada</li>
                    <li>• Abogados certificados</li>
                    <li>• Agenda flexible y reserva online</li>
                    <li>• Múltiples especialidades</li>
                  </ul>
                </CardContent>
                <CardFooter>
                  <Button className="w-full gap-2" onClick={() => setLocation('/consultas')} data-testid="button-view-consultations">
                    Agendar Consulta
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </CardFooter>
              </Card>

              <Card className="hover-elevate transition-all" data-testid="card-service-courses">
                <CardHeader>
                  <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-full mb-4 w-fit">
                    <GraduationCap className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle>Cursos Empresariales</CardTitle>
                  <CardDescription>
                    Capacitación legal para equipos y empresas con programas especializados
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Cursos online y presenciales</li>
                    <li>• Certificación profesional</li>
                    <li>• Programas personalizados in-house</li>
                    <li>• Derecho laboral, compliance y más</li>
                  </ul>
                </CardContent>
                <CardFooter>
                  <Button className="w-full gap-2" onClick={() => setLocation('/cursos')} data-testid="button-view-courses">
                    Ver Cursos
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </div>
        </section>

        <section id="plantillas" className="w-full py-16 bg-muted/30">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="space-y-8">
              <div className="text-center space-y-4">
                <h2 className="text-3xl font-semibold text-foreground lg:text-4xl">
                  Explora Nuestras Plantillas
                </h2>
                <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                  Encuentra el contrato legal perfecto para tus necesidades
                </p>
              </div>

              <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full md:w-96">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Buscar plantillas..."
                    className="pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    data-testid="input-search-templates"
                  />
                </div>
                
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant={selectedCategory === null ? "default" : "outline"}
                    onClick={() => setSelectedCategory(null)}
                    data-testid="button-category-all"
                  >
                    Todas
                  </Button>
                  {categories.map((category) => (
                    <Button
                      key={category}
                      variant={selectedCategory === category ? "default" : "outline"}
                      onClick={() => setSelectedCategory(category)}
                      data-testid={`button-category-filter-${category.toLowerCase()}`}
                    >
                      {category}
                    </Button>
                  ))}
                </div>
              </div>

              {isLoading ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div
                      key={i}
                      className="h-96 rounded-lg bg-muted/50 animate-pulse"
                    />
                  ))}
                </div>
              ) : filteredTemplates && filteredTemplates.length > 0 ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {filteredTemplates.map((template) => (
                    <TemplateCard
                      key={template.id}
                      template={template}
                      onAddToCart={addToCart}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-muted-foreground" data-testid="text-no-templates">
                    No se encontraron plantillas
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        <TrustSection />
      </main>

      <Footer />

      <CartSheet
        open={cartOpen}
        onOpenChange={setCartOpen}
        items={cartItems}
        onRemoveItem={removeFromCart}
        onCheckout={() => setLocation("/checkout")}
      />
    </div>
  );
}
