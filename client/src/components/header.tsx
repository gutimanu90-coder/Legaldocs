import { Link } from "wouter";
import { ShoppingCart, Scale, Menu, FileText, LogIn, LogOut, User, Calendar, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "./theme-toggle";
import { useAuth } from "@/hooks/useAuth";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface HeaderProps {
  cartItemCount?: number;
  onCartClick?: () => void;
}

export function Header({ cartItemCount = 0, onCartClick }: HeaderProps) {
  const { user, isLoading: authLoading } = useAuth();

  const categories = [
    { name: "Laboral", href: "/?category=laboral" },
    { name: "Empresarial", href: "/?category=empresarial" },
    { name: "Inmobiliario", href: "/?category=inmobiliario" },
    { name: "Civil", href: "/?category=civil" },
    { name: "Comercial", href: "/?category=comercial" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/">
            <div className="flex items-center gap-2 hover-elevate active-elevate-2 rounded-md px-3 py-2 cursor-pointer" data-testid="link-home">
              <Scale className="h-6 w-6 text-primary" />
              <span className="text-xl font-bold text-foreground">LegalDocs</span>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <NavigationMenu className="hidden md:flex">
              <NavigationMenuList>
                <NavigationMenuItem>
                  <NavigationMenuTrigger data-testid="button-contract-types">
                    <FileText className="h-4 w-4 mr-2" />
                    Tipos de Contrato
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <ul className="grid w-[400px] gap-3 p-4">
                      {categories.map((category) => (
                        <li key={category.name}>
                          <Link href={category.href}>
                            <div className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover-elevate active-elevate-2 cursor-pointer" data-testid={`link-category-${category.name.toLowerCase()}`}>
                              <div className="text-sm font-medium leading-none">{category.name}</div>
                              <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
                                Plantillas legales de {category.name.toLowerCase()}
                              </p>
                            </div>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </NavigationMenuContent>
                </NavigationMenuItem>
              </NavigationMenuList>
            </NavigationMenu>

            <Link href="/consultas">
              <Button variant="ghost" className="hidden md:flex gap-2" data-testid="button-consultations">
                <Calendar className="h-4 w-4" />
                Consultorías
              </Button>
            </Link>
            
            <Link href="/cursos">
              <Button variant="ghost" className="hidden md:flex gap-2" data-testid="button-courses">
                <GraduationCap className="h-4 w-4" />
                Cursos Empresas
              </Button>
            </Link>
            
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              onClick={onCartClick}
              data-testid="button-cart"
            >
              <ShoppingCart className="h-5 w-5" />
              {cartItemCount > 0 && (
                <Badge 
                  className="absolute -right-1 -top-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs bg-accent text-accent-foreground"
                  data-testid="badge-cart-count"
                >
                  {cartItemCount}
                </Badge>
              )}
            </Button>

            {!authLoading && (
              <>
                {user ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" data-testid="button-user-menu">
                        <User className="h-5 w-5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                      <DropdownMenuLabel>
                        <div className="flex flex-col space-y-1">
                          <p className="text-sm font-medium leading-none">{user.firstName || user.username || 'Usuario'}</p>
                          <p className="text-xs leading-none text-muted-foreground">
                            {user.email}
                          </p>
                        </div>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link href="/mis-plantillas" data-testid="link-my-templates">
                          <FileText className="mr-2 h-4 w-4" />
                          <span>Mis Plantillas</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <a href="/auth/logout" data-testid="link-logout">
                          <LogOut className="mr-2 h-4 w-4" />
                          <span>Cerrar Sesión</span>
                        </a>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Button variant="ghost" size="icon" asChild data-testid="button-login">
                    <a href="/auth/login">
                      <LogIn className="h-5 w-5" />
                    </a>
                  </Button>
                )}
              </>
            )}

            <ThemeToggle />

            <Button variant="ghost" size="icon" className="md:hidden" data-testid="button-menu">
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
