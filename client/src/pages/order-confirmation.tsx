import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { CheckCircle2, Download, ArrowLeft, FileText } from "lucide-react";
import type { Order } from "@shared/schema";

export default function OrderConfirmation() {
  const [, params] = useRoute("/order/:orderId");

  const { data: order, isLoading } = useQuery<Order>({
    queryKey: ["/api/orders", params?.orderId],
    enabled: !!params?.orderId,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header cartItemCount={0} onCartClick={() => {}} />
        <main className="flex-1 flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
        </main>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header cartItemCount={0} onCartClick={() => {}} />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-4">
            <h2 className="text-2xl font-semibold">Orden no encontrada</h2>
            <Link href="/">
              <Button>Volver al inicio</Button>
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const orderItems = JSON.parse(order.items);

  return (
    <div className="min-h-screen flex flex-col">
      <Header cartItemCount={0} onCartClick={() => {}} />

      <main className="flex-1 bg-muted/30">
        <div className="container mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12">
          <Link href="/">
            <div className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 cursor-pointer" data-testid="link-back">
              <ArrowLeft className="h-4 w-4" />
              Volver al inicio
            </div>
          </Link>

          <div className="space-y-6">
            {/* Success Message */}
            <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5">
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <CheckCircle2 className="h-12 w-12 text-primary flex-shrink-0" />
                  <div className="flex-1">
                    <h1 className="text-2xl font-bold mb-2" data-testid="text-success-title">
                      {order.status === "completed" ? "¡Compra Confirmada!" : "Orden Procesándose"}
                    </h1>
                    <p className="text-muted-foreground">
                      {order.status === "completed" 
                        ? "Tu orden ha sido procesada exitosamente. Puedes descargar tus plantillas a continuación."
                        : "Tu orden está siendo procesada. Recibirás un email cuando esté lista."}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Order Details */}
            <Card>
              <CardHeader>
                <CardTitle>Detalles de la Orden</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Número de Orden</p>
                    <p className="font-mono font-medium" data-testid="text-order-id">{order.id}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Estado</p>
                    <p className="font-medium capitalize" data-testid="text-order-status">{order.status}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Cliente</p>
                    <p className="font-medium">{order.customerName}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Email</p>
                    <p className="font-medium">{order.customerEmail}</p>
                  </div>
                </div>

                <Separator />

                <div>
                  <p className="text-muted-foreground mb-3">Plantillas Adquiridas</p>
                  <div className="space-y-3">
                    {orderItems.map((item: any) => (
                      <div 
                        key={item.id} 
                        className="flex items-center justify-between p-3 rounded-md bg-muted/50"
                        data-testid={`order-item-${item.id}`}
                      >
                        <div className="flex items-center gap-3 flex-1">
                          <FileText className="h-5 w-5 text-primary" />
                          <div>
                            <p className="font-medium">{item.name}</p>
                            <p className="text-sm text-muted-foreground">${item.price.toLocaleString('es-CL')} CLP</p>
                          </div>
                        </div>
                        {order.status === "completed" && (
                          <a
                            href={`/api/download/${order.id}/${item.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Button 
                              size="sm" 
                              variant="default"
                              data-testid={`button-download-${item.id}`}
                            >
                              <Download className="h-4 w-4 mr-2" />
                              Descargar PDF
                            </Button>
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="flex justify-between items-center">
                  <span className="font-semibold">Total</span>
                  <span className="text-xl font-bold font-mono" data-testid="text-order-total">
                    ${order.total.toLocaleString('es-CL')} CLP
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Help Card */}
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground">
                  Si tienes alguna pregunta sobre tu orden o necesitas asistencia, 
                  contacta a nuestro equipo de soporte en <span className="font-medium text-foreground">soporte@legaldocs.cl</span>
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
