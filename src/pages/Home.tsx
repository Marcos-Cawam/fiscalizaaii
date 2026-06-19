import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight, Megaphone, Map as MapIcon, Users, Building2,
  CheckCircle2, MessageSquare, Handshake, BarChart3, Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ReportCard } from "@/components/reports/ReportCard";
import { useMapData, useReports, useCategories } from "@/hooks/useFiscalizAi";
import campinasAerea from "@/assets/campinas-aerea.png";

export default function Home() {
  const { data: mapData = [] } = useMapData();
  const { data: latest = [] } = useReports({ sort: "recent", limit: 6 });
  const { data: categories = [] } = useCategories();

  const totalOpen = mapData.reduce((a, n) => a + n.open, 0);
  const totalResolved = mapData.reduce((a, n) => a + n.resolved, 0);
  const totalNeighborhoods = mapData.length;
  const totalSupports = latest.reduce((a, r) => a + (r.support_count ?? 0), 0);

  const stats = [
    { label: "Denúncias registradas", value: totalOpen + totalResolved, Icon: Megaphone, accent: true },
    { label: "Problemas resolvidos", value: totalResolved, Icon: CheckCircle2 },
    { label: "Bairros monitorados", value: totalNeighborhoods, Icon: Building2, accent: true },
    { label: "Participação cidadã", value: totalSupports, Icon: Users },
  ];

  const steps = [
    { n: "01", emoji: "📢", title: "Registre um problema", desc: "Aponte no mapa o que precisa ser resolvido no seu bairro.", Icon: Megaphone },
    { n: "02", emoji: "🤝", title: "Apoie demandas da comunidade", desc: "Reforce causas dos seus vizinhos para ganhar visibilidade.", Icon: Handshake },
    { n: "03", emoji: "🗺️", title: "Visualize os desafios da cidade", desc: "Explore o heatmap territorial e o panorama por região.", Icon: MapIcon },
    { n: "04", emoji: "📈", title: "Acompanhe indicadores urbanos", desc: "Veja em tempo real a evolução de Campinas, bairro a bairro.", Icon: BarChart3 },
  ];

  return (
    <div className="bg-background">
      {/* HERO COM BANNER */}
      <section className="relative">
        <div className="relative h-[560px] md:h-[680px] w-full overflow-hidden">
          <img
            src={campinasAerea}
            alt="Vista aérea de Campinas com a Lagoa do Taquaral e o skyline da cidade"
            className="absolute inset-0 h-full w-full object-cover"
            loading="eager"
          />
          {/* Overlay roxo 20% + gradiente roxo→âmbar p/ leitura */}
          <div className="absolute inset-0" style={{ backgroundColor: "#633B74", opacity: 0.2 }} />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(135deg, rgba(99,59,116,0.85) 0%, rgba(99,59,116,0.55) 45%, rgba(243,165,15,0.35) 100%)",
            }}
          />

          <div className="relative h-full container flex items-center">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-3xl text-white"
            >
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur px-3 py-1 text-xs font-semibold ring-1 ring-white/25">
                <Sparkles className="h-3.5 w-3.5 text-accent" />
                Observatório cidadão de inteligência urbana
              </div>
              <h1 className="mt-5 text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.02]">
                FiscalizAí <span className="text-accent">Campinas</span>
              </h1>
              <p className="mt-4 text-xl md:text-2xl font-semibold text-white/95">
                Mapeando problemas. Conectando soluções.
              </p>
              <p className="mt-5 text-base md:text-lg text-white/85 max-w-2xl leading-relaxed">
                Acompanhe os desafios urbanos da cidade, participe das discussões da sua região
                e ajude a construir uma Campinas melhor para todos.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/denuncias/nova">
                  <Button
                    size="lg"
                    className="rounded-full bg-accent text-accent-foreground hover:bg-accent/90 shadow-elegant font-semibold"
                  >
                    <Megaphone className="mr-2 h-4 w-4" />
                    Registrar Problema
                  </Button>
                </Link>
                <Link to="/mapa">
                  <Button
                    size="lg"
                    variant="outline"
                    className="rounded-full bg-white/10 border-white/40 text-white hover:bg-white/20 backdrop-blur"
                  >
                    <MapIcon className="mr-2 h-4 w-4" />
                    Explorar Mapa Urbano
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>

          {/* linha decorativa âmbar no rodapé do banner */}
          <div className="absolute bottom-0 left-0 right-0 h-1 gradient-purple-amber" />
        </div>
      </section>

      {/* INDICADORES */}
      <section className="container -mt-10 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {stats.map(({ label, value, Icon, accent }) => (
            <Card
              key={label}
              className={`p-5 rounded-2xl border-border/60 bg-card shadow-sm ${
                accent ? "ring-1 ring-accent/30" : ""
              }`}
            >
              <div className="flex items-center justify-between">
                <div className={`grid h-9 w-9 place-items-center rounded-xl ${accent ? "bg-accent/15 text-accent" : "bg-primary-soft text-primary"}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className={`h-2 w-2 rounded-full ${accent ? "bg-accent" : "bg-primary"}`} />
              </div>
              <div className="mt-3 text-3xl font-extrabold text-foreground tabular-nums">{value}</div>
              <div className="text-xs text-muted-foreground mt-1">{label}</div>
              <div className={`mt-3 h-0.5 w-8 rounded-full ${accent ? "bg-accent" : "bg-primary/40"}`} />
            </Card>
          ))}
        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section className="container py-20 md:py-24">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-accent">
            <span className="h-px w-8 bg-accent" /> Como funciona <span className="h-px w-8 bg-accent" />
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mt-3 text-foreground">
            Quatro passos para transformar sua cidade
          </h2>
          <p className="text-muted-foreground mt-3">
            Uma plataforma simples para que cada morador participe da construção de uma Campinas melhor.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {steps.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
            >
              <Card className="relative p-7 rounded-2xl border-border/60 bg-card hover:shadow-elegant hover:-translate-y-1 hover:border-accent/40 transition-all h-full">
                <div className="flex items-center justify-between mb-5">
                  <div className="text-4xl">{s.emoji}</div>
                  <div className="text-xs font-bold tracking-widest text-accent">{s.n}</div>
                </div>
                <div className="font-bold text-foreground text-lg">{s.title}</div>
                <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{s.desc}</p>
                <div className="mt-5 h-0.5 w-10 rounded-full gradient-purple-amber" />
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* TEMAS */}
      <section className="container pb-20">
        <div className="flex items-end justify-between mb-8 gap-4">
          <div>
            <div className="text-xs uppercase tracking-wider font-semibold text-accent">Temas urbanos</div>
            <h2 className="text-2xl md:text-3xl font-bold mt-1 text-foreground">Áreas que mais aparecem nas denúncias</h2>
          </div>
          <Link to="/temas" className="text-sm font-medium text-primary flex items-center gap-1 hover:gap-2 transition-all">
            Ver todos <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {categories.map((c) => (
            <Link key={c.id} to={`/temas/${c.slug}`}>
              <Card className="p-5 rounded-2xl border-border/60 bg-card hover:shadow-elegant hover:border-accent/40 hover:-translate-y-0.5 transition-all">
                <div className="text-3xl">{c.emoji}</div>
                <div className="mt-3 font-semibold text-foreground">{c.name}</div>
                <div className="text-xs text-accent font-medium mt-1">Ver denúncias →</div>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* DENÚNCIAS RECENTES */}
      <section className="container py-12 border-t border-border/60">
        <div className="flex items-end justify-between mb-8 gap-4">
          <div>
            <div className="text-xs uppercase tracking-wider font-semibold text-accent">Em destaque</div>
            <h2 className="text-2xl md:text-3xl font-bold mt-1 text-foreground">Denúncias recentes</h2>
          </div>
          <Link to="/denuncias" className="text-sm font-medium text-primary flex items-center gap-1 hover:gap-2 transition-all">
            Ver feed completo <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {latest.map((r, i) => (
            <ReportCard key={r.id} report={r as any} index={i} />
          ))}
        </div>
      </section>

      {/* CHAMADA INSTITUCIONAL — gradiente roxo→amarelo */}
      <section className="container py-20">
        <div
          className="relative overflow-hidden rounded-3xl p-10 md:p-16 text-white"
          style={{ background: "linear-gradient(135deg, #633B74 0%, #7a4a8e 55%, #F3A50F 100%)" }}
        >
          <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-accent/30 blur-3xl" />
          <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <div className="relative max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur ring-1 ring-white/20">
              <MessageSquare className="h-3.5 w-3.5" />
              Sua cidade precisa da sua voz
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mt-4 leading-tight">
              Cada denúncia conta uma história. <span className="text-accent">Conte a sua.</span>
            </h2>
            <p className="mt-4 opacity-95 text-base md:text-lg">
              Junte-se aos moradores que estão transformando Campinas em uma cidade melhor —
              com mais transparência, mais participação e mais resultado.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/denuncias/nova">
                <Button size="lg" className="rounded-full bg-white text-primary hover:bg-white/90 shadow-elegant font-semibold">
                  Registrar agora
                </Button>
              </Link>
              <Link to="/sobre">
                <Button size="lg" variant="outline" className="rounded-full border-white/40 bg-white/10 text-white hover:bg-white/20 backdrop-blur">
                  Conhecer o projeto
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
