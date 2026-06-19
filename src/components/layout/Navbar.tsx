import { Link, NavLink, useLocation } from "react-router-dom";
import { useState } from "react";
import { Menu, X, MapPin } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";

const links = [
  { to: "/", label: "Início", emoji: "🏠" },
  { to: "/sobre", label: "Sobre", emoji: "ℹ️" },
  { to: "/mapa", label: "Mapa", emoji: "🗺️" },
  { to: "/denuncias", label: "Denúncias", emoji: "📢" },
  { to: "/temas", label: "Temas", emoji: "🏷️" },
  { to: "/panorama", label: "Panorama", emoji: "📈" },
  { to: "/legislativo", label: "Legislativo", emoji: "🏛️" },
];

export function Navbar() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const loc = useLocation();

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 glass">
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 font-bold" onClick={() => setOpen(false)}>
          <div className="grid h-9 w-9 place-items-center rounded-xl gradient-hero text-primary-foreground shadow-glow">
            <MapPin className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="text-base">FiscalizAí</div>
            <div className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Campinas</div>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === "/"}
              className={({ isActive }) =>
                `rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive ? "bg-primary-soft text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`
              }
            >
              <span className="mr-1.5">{l.emoji}</span>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link to="/denuncias/nova" className="hidden md:block">
            <Button size="sm" className="rounded-full gradient-hero text-primary-foreground shadow-elegant hover:opacity-95">
              📢 Registrar
            </Button>
          </Link>
          {user ? (
            <Link to="/perfil">
              <Button size="sm" variant="outline" className="rounded-full">👤 Perfil</Button>
            </Link>
          ) : (
            <Link to="/auth">
              <Button size="sm" variant="outline" className="rounded-full">Entrar</Button>
            </Link>
          )}
          <button className="lg:hidden p-2" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t border-border/60 bg-background">
          <nav className="container py-3 grid gap-1">
            {links.map((l) => {
              const active = loc.pathname === l.to || (l.to !== "/" && loc.pathname.startsWith(l.to));
              return (
                <NavLink
                  key={l.to}
                  to={l.to}
                  onClick={() => setOpen(false)}
                  className={`rounded-xl px-4 py-3 text-sm font-medium ${
                    active ? "bg-primary-soft text-primary" : "text-foreground hover:bg-muted"
                  }`}
                >
                  <span className="mr-2">{l.emoji}</span>
                  {l.label}
                </NavLink>
              );
            })}
            <Link to="/denuncias/nova" onClick={() => setOpen(false)}>
              <Button className="w-full mt-2 rounded-full gradient-hero text-primary-foreground">
                📢 Registrar Problema
              </Button>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
