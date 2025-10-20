import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { FileText, Loader2, Lock } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";

export default function MyTemplates() {
  const { user, isLoading: authLoading } = useAuth();

  const { data: userTemplates, isLoading } = useQuery({
    queryKey: ["/api/user/templates"],
    enabled: !!user,
  });

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-16 text-center">
        <Lock className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
        <h1 className="text-3xl font-bold mb-4">Acceso Restringido</h1>
        <p className="text-muted-foreground mb-6">
          Debes iniciar sesión para ver tus plantillas.
        </p>
        <Button asChild>
          <Link href="/auth/login" data-testid="link-login">Iniciar Sesión</Link>
        </Button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <main className="flex-1 bg-muted/30">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2" data-testid="text-my-templates-title">Mis Plantillas</h1>
          <p className="text-muted-foreground">
            Gestiona y personaliza tus plantillas adquiridas
          </p>
        </div>

        {!userTemplates || userTemplates.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <FileText className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-semibold mb-2">No tienes plantillas</h3>
              <p className="text-muted-foreground mb-6">
                Compra plantillas premium para comenzar a personalizarlas
              </p>
              <Button asChild>
                <Link href="/" data-testid="link-browse-templates">Explorar Plantillas</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {userTemplates.map((ut: any) => (
              <Card key={ut.id} className="hover-elevate" data-testid={`card-template-${ut.id}`}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <CardTitle className="text-lg mb-2">{ut.template.name}</CardTitle>
                      <CardDescription className="line-clamp-2">
                        {ut.template.description}
                      </CardDescription>
                    </div>
                    <Badge variant="secondary" className="shrink-0">
                      {ut.template.category}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-sm text-muted-foreground">
                    Adquirida: {new Date(ut.purchasedAt).toLocaleDateString('es-CL')}
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      asChild 
                      className="flex-1" 
                      data-testid={`button-edit-${ut.id}`}
                    >
                      <Link href={`/editor/${ut.id}`}>
                        Editar
                      </Link>
                    </Button>
                    <Button 
                      variant="outline" 
                      asChild
                      data-testid={`button-view-${ut.id}`}
                    >
                      <Link href={`/template/${ut.template.id}`}>
                        Ver Detalles
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
