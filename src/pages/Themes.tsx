import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { useCategories, useReports } from "@/hooks/useFiscalizAi";

export default function Themes() {
  const { data: categories = [] } = useCategories();
  const { data: reports = [] } = useReports({});

  const stats = categories.map((c) => {
    const list = reports.filter((r: any) => r.categories?.slug === c.slug);
    return {
      ...c,
      total: list.length,
      open: list.filter((r) => r.status !== "resolvida").length,
      critical: list.filter((r) => r.priority_label === "critica").length,
    };
  });

  return (
    <div className="container py-10">
      <div className="text-xs uppercase tracking-wider font-semibold text-primary">🏷️ Temas urbanos</div>
      <h1 className="text-3xl md:text-4xl font-bold mt-1">Os desafios da cidade, por tema</h1>
      <p className="text-muted-foreground mt-2 max-w-2xl">Explore os principais temas que mobilizam moradores de Campinas.</p>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
        {stats.map((s) => (
          <Link key={s.id} to={`/temas/${s.slug}`}>
            <Card className="p-6 rounded-2xl border-border/60 hover:shadow-float hover:-translate-y-0.5 transition-all h-full">
              <div className="text-4xl">{s.emoji}</div>
              <div className="mt-4 font-bold text-lg">{s.name}</div>
              <div className="mt-3 flex gap-4 text-xs text-muted-foreground">
                <span>📢 <b className="text-foreground">{s.open}</b> abertas</span>
                <span>🔥 <b className="text-foreground">{s.critical}</b> críticas</span>
                <span>📊 <b className="text-foreground">{s.total}</b> total</span>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
