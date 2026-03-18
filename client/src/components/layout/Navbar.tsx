import { Link, useLocation } from "wouter";
import { Activity } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const [location] = useLocation();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-xl">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-primary hover:opacity-80 transition-opacity">
          <Activity className="w-6 h-6" />
          <span className="font-display font-bold text-xl tracking-tight text-foreground">
            Que<span className="text-primary">care</span>
          </span>
        </Link>
        
        <nav className="hidden md:flex items-center gap-6">
          <NavLink href="/register" active={location === "/register"}>Register</NavLink>
          <NavLink href="/display" active={location === "/display"}>TV Display</NavLink>
          <NavLink href="/admin" active={location === "/admin"}>Staff Dashboard</NavLink>
          <NavLink href="/admin/analytics" active={location === "/admin/analytics"}>Analytics</NavLink>
        </nav>

        <div className="md:hidden">
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin">Dashboard</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}

function NavLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link 
      href={href} 
      className={`text-sm font-medium transition-colors hover:text-primary ${
        active ? "text-primary" : "text-muted-foreground"
      }`}
    >
      {children}
    </Link>
  );
}
