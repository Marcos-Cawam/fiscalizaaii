import { Link } from "react-router-dom";
import { ArrowUpRight, Heart, Mail, MapPin, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const platformLinks = [
  { to: "/mapa", label: "Mapa urbano" },
  { to: "/denuncias", label: "Denúncias" },
  { to: "/temas", label: "Temas" },
  { to: "/panorama", label: "Panorama" },
  { to: "/legislativo", label: "Legislativo" },
];

const participateLinks = [
  { to: "/denuncias/nova", label: "Registrar problema" },
  { to: "/auth", label: "Criar conta" },
  { to: "/perfil", label: "Meu perfil" },
];

const institutionalLinks = [
  { to: "/sobre", label: "Sobre o projeto" },
  { to: "/sobre", label: "Como funciona" },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-20">
      {/* CTA */}
      <div className="container pb-10">
        <div className="relative overflow-hidden rounded-3xl gradient-hero px-8 py-10 md:px-12 md:py-14 text-primary-foreground shadow-float">
          <div className="absolute -top-20 -right-20 h-56 w-56 rounded-full bg-accent/25 blur-3xl" />
          <div className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold ring-1 ring-white/20 backdrop-blur">
                <Sparkles className="h-3.5 w-3.5 text-accent" />
                Sua voz transforma Campinas
              </div>
              <h2 className="mt-4 text-2xl md:text-3xl font-bold tracking-tight">
                Encontrou um problema no seu bairro?
              </h2>
              <p className="mt-2 text-sm md:text-base text-white/85 leading-relaxed">
                Registre, apoie demandas da comunidade e acompanhe a evolução da cidade em tempo real.
              </p>
            </div>
            <Link to="/denuncias/nova" className="shrink-0">
              <Button
                size="lg"
                className="rounded-full bg-accent text-accent-foreground hover:bg-accent/90 shadow-elegant font-semibold w-full md:w-auto"
              >
                Registrar agora
                <ArrowUpRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Main footer */}
      <div className="bg-card">
        <div className="container py-14 md:py-16">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
            {/* Brand */}
            <div className="lg:col-span-4">
              <Link to="/" className="inline-flex items-center gap-3 group">
                <div className="grid h-11 w-11 place-items-center rounded-2xl gradient-hero text-primary-foreground shadow-glow transition-transform group-hover:scale-105">
                  <MapPin className="h-5 w-5" />
                </div>
                <div className="leading-tight">
                  <div className="text-lg font-bold text-foreground">FiscalizAí</div>
                  <div className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                    Campinas
                  </div>
                </div>
              </Link>
              <p className="mt-5 text-sm text-muted-foreground leading-relaxed max-w-sm">
                Observatório cidadão de inteligência urbana. Mapeando problemas, conectando soluções
                e fortalecendo a participação em Campinas.
              </p>
              <a
                href="mailto:contato@fiscalizaicampinas.org.br"
                className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
              >
                <Mail className="h-4 w-4" />
                contato@fiscalizaicampinas.org.br
              </a>
            </div>

            {/* Plataforma */}
            <div className="lg:col-span-3">
              <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">Plataforma</h3>
              <ul className="mt-4 space-y-2.5">
                {platformLinks.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="text-sm text-muted-foreground hover:text-primary transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Participe */}
            <div className="lg:col-span-2">
              <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">Participe</h3>
              <ul className="mt-4 space-y-2.5">
                {participateLinks.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="text-sm text-muted-foreground hover:text-primary transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Institucional */}
            <div className="lg:col-span-3">
              <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">Institucional</h3>
              <ul className="mt-4 space-y-2.5">
                {institutionalLinks.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="container flex flex-col gap-4 border-t border-border/40 py-6 md:flex-row md:items-center md:justify-between">
          <p className="text-xs text-muted-foreground">
            © {year} FiscalizAí Campinas. Todos os direitos reservados.
          </p>
          <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            Feito com <Heart className="h-3.5 w-3.5 text-brand-pink fill-brand-pink" /> para Campinas
          </p>
        </div>
      </div>
    </footer>
  );
}
