import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { useState, useEffect } from "react";
import { Loader2, Download, Save, ArrowLeft, FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Separator } from "@/components/ui/separator";

export default function Editor() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});

  // Get user template details
  const { data: userTemplates, isLoading: templatesLoading } = useQuery({
    queryKey: ["/api/user/templates"],
    enabled: !!user,
  });

  const userTemplate = userTemplates?.find((ut: any) => ut.id === id);

  // Get saved template data
  const { data: savedData, isLoading: dataLoading } = useQuery({
    queryKey: ["/api/template-data", id],
    enabled: !!id,
  });

  // Initialize field values from saved data when query resolves
  useEffect(() => {
    if (savedData && savedData.length > 0) {
      const values: Record<string, string> = {};
      savedData.forEach((item: any) => {
        values[item.fieldName] = item.fieldValue;
      });
      setFieldValues(values);
    }
  }, [savedData]);

  // Save template data mutation
  const saveMutation = useMutation({
    mutationFn: async (data: { fieldName: string; fieldValue: string }[]) => {
      return apiRequest("POST", "/api/template-data", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/template-data", id] });
      toast({
        title: "Guardado exitoso",
        description: "Tus cambios han sido guardados",
      });
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudieron guardar los cambios",
      });
    },
  });

  const handleFieldChange = (fieldName: string, value: string) => {
    setFieldValues(prev => ({ ...prev, [fieldName]: value }));
  };

  const handleSave = () => {
    const dataToSave = Object.entries(fieldValues).map(([fieldName, fieldValue]) => ({
      userTemplateId: id!,
      fieldName,
      fieldValue,
    }));
    saveMutation.mutate(dataToSave);
  };

  const handleDownload = () => {
    window.open(`/api/download-custom/${id}`, '_blank');
  };

  if (authLoading || templatesLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="text-3xl font-bold mb-4">Acceso Denegado</h1>
        <p className="text-muted-foreground mb-6">
          Debes iniciar sesión para acceder al editor.
        </p>
        <Button asChild>
          <a href="/auth/login">Iniciar Sesión</a>
        </Button>
      </div>
    );
  }

  if (!userTemplate) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-16 text-center">
        <FileText className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
        <h1 className="text-3xl font-bold mb-4">Plantilla no encontrada</h1>
        <p className="text-muted-foreground mb-6">
          No tienes acceso a esta plantilla.
        </p>
        <Button asChild>
          <a href="/mis-plantillas">Ver Mis Plantillas</a>
        </Button>
      </div>
    );
  }

  // Define customizable fields for the template
  const templateFields = [
    { name: "nombreCompleto", label: "Nombre Completo", type: "text", placeholder: "Ej: Juan Pérez González" },
    { name: "rut", label: "RUT", type: "text", placeholder: "Ej: 12.345.678-9" },
    { name: "domicilio", label: "Domicilio", type: "text", placeholder: "Ej: Av. Providencia 123, Santiago" },
    { name: "profesion", label: "Profesión u Ocupación", type: "text", placeholder: "Ej: Ingeniero Civil" },
    { name: "estadoCivil", label: "Estado Civil", type: "text", placeholder: "Ej: Soltero/a, Casado/a" },
    { name: "fechaDocumento", label: "Fecha del Documento", type: "date" },
    { name: "lugarFirma", label: "Lugar de Firma", type: "text", placeholder: "Ej: Santiago, Chile" },
    { name: "observaciones", label: "Observaciones Adicionales", type: "textarea", placeholder: "Ingrese cualquier información adicional relevante" },
  ];

  return (
    <main className="flex-1 bg-muted/30">
      <div className="container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-6">
          <Button 
            variant="ghost" 
            onClick={() => setLocation("/mis-plantillas")}
            className="mb-4"
            data-testid="button-back"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver a Mis Plantillas
          </Button>

          <div className="flex flex-col gap-2 mb-4">
            <h1 className="text-3xl font-bold" data-testid="text-editor-title">
              {userTemplate.template.name}
            </h1>
            <p className="text-muted-foreground">
              {userTemplate.template.description}
            </p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Personalizar Documento</CardTitle>
                <CardDescription>
                  Complete los campos con su información personal
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {templateFields.map((field) => (
                  <div key={field.name} className="space-y-2">
                    <Label htmlFor={field.name}>{field.label}</Label>
                    {field.type === "textarea" ? (
                      <Textarea
                        id={field.name}
                        placeholder={field.placeholder}
                        value={fieldValues[field.name] || ""}
                        onChange={(e) => handleFieldChange(field.name, e.target.value)}
                        rows={4}
                        data-testid={`input-${field.name}`}
                      />
                    ) : (
                      <Input
                        id={field.name}
                        type={field.type}
                        placeholder={field.placeholder}
                        value={fieldValues[field.name] || ""}
                        onChange={(e) => handleFieldChange(field.name, e.target.value)}
                        data-testid={`input-${field.name}`}
                      />
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-20">
              <CardHeader>
                <CardTitle>Acciones</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  className="w-full"
                  onClick={handleSave}
                  disabled={saveMutation.isPending}
                  data-testid="button-save"
                >
                  {saveMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Guardando...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Guardar Cambios
                    </>
                  )}
                </Button>

                <Separator />

                <Button
                  variant="outline"
                  className="w-full"
                  onClick={handleDownload}
                  data-testid="button-download"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Descargar PDF
                </Button>

                <div className="pt-3 text-xs text-muted-foreground space-y-2">
                  <p>
                    💾 Los cambios se guardan en tu cuenta y puedes volver a editarlos en cualquier momento.
                  </p>
                  <p>
                    📄 El PDF incluirá toda la información que hayas completado en este formulario.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </main>
  );
}
