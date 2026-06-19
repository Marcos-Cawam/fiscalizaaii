import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const cards = [
  { emoji: "📜", title: "Projetos de Lei", desc: "Acompanhe iniciativas legislativas que afetam sua região." },
  { emoji: "🗳️", title: "Votações", desc: "Veja como vereadores votam em temas urbanos." },
  { emoji: "🔔", title: "Alertas", desc: "Receba avisos sobre pautas relevantes para você." },
  { emoji: "📅", title: "Audiências Públicas", desc: "Calendário de participação cidadã." },
  { emoji: "📊", title: "Indicadores Legislativos", desc: "Performance e produtividade do legislativo municipal." },
  { emoji: "🔗", title: "Integração com Problemas Urbanos", desc: "Conecte denúncias a leis e projetos relacionados." },
];

export default function Legislative() {
  return (
    <div className="container py-12 max-w-5xl">
      <div className="text-center max-w-2xl mx-auto">
        <Badge className="rounded-full gradient-hero text-primary-foreground border-0 mb-4">Próxima fase do FiscalizAí Campinas</Badge>
        <div className="text-6xl mb-3">🏛️</div>
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">Módulo Legislativo</h1>
        <div className="mt-3 text-sm font-bold tracking-wider text-primary">EM CONSTRUÇÃO 🚧</div>
        <p className="mt-4 text-muted-foreground text-lg">
          Em breve você poderá acompanhar projetos de lei, votações, audiências públicas e iniciativas relacionadas aos problemas urbanos da cidade.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-12">
        {cards.map((c) => (
          <Card key={c.title} className="p-6 rounded-2xl border-border/60 hover:shadow-elegant transition-all">
            <div className="text-4xl">{c.emoji}</div>
            <div className="mt-4 font-bold">{c.title}</div>
            <div className="mt-2 text-sm text-muted-foreground">{c.desc}</div>
          </Card>
        ))}
      </div>

      <Card className="mt-10 p-8 rounded-3xl gradient-hero text-primary-foreground text-center">
        <div className="text-2xl font-bold">Quer ser avisado quando estiver pronto?</div>
        <p className="mt-2 opacity-90">Continue participando das denúncias urbanas — o módulo legislativo nasce a partir do que vocês relatam.</p>
      </Card>
    </div>
  );
}
