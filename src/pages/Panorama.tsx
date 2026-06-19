import { Card } from "@/components/ui/card";
import { CityMap, HeatmapLegend, CITY_MAP_HEIGHT } from "@/components/map/CityMap";
import { useMapData, useReports, useCategories } from "@/hooks/useFiscalizAi";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";

export default function Panorama() {
  const { data: mapData = [] } = useMapData();
  const { data: reports = [] } = useReports({});
  const { data: cats = [] } = useCategories();

  const total = reports.length;
  const open = reports.filter((r) => r.status !== "resolvida").length;
  const resolved = reports.filter((r) => r.status === "resolvida").length;
  const critical = reports.filter((r) => r.priority_label === "critica").length;
  const supportsTotal = reports.reduce((a, r) => a + (r.support_count ?? 0), 0);
  const resolutionRate = total ? Math.round((resolved / total) * 100) : 0;

  const topCriticalHoods = [...mapData].sort((a, b) => b.score - a.score).slice(0, 5);
  const topResolvedHoods = [...mapData].sort((a, b) => b.resolved - a.resolved).slice(0, 5);

  const topCats = cats.map((c) => ({
    ...c,
    count: reports.filter((r: any) => r.categories?.slug === c.slug).length,
  })).sort((a, b) => b.count - a.count);

  return (
    <div className="container py-10">
      <div className="text-xs uppercase tracking-wider font-semibold text-primary">📈 Panorama urbano</div>
      <h1 className="text-3xl md:text-4xl font-bold mt-1">Inteligência territorial em tempo real</h1>
      <p className="text-muted-foreground mt-2 max-w-2xl">A pulsação da cidade, traduzida em dados.</p>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-6">
        {[
          { label: "📢 Abertas", value: open },
          { label: "✅ Resolvidas", value: resolved },
          { label: "🔥 Críticas", value: critical },
          { label: "🤝 Apoios", value: supportsTotal },
        ].map((s) => (
          <Card key={s.label} className="p-5 rounded-2xl">
            <div className="text-xs text-muted-foreground">{s.label}</div>
            <div className="text-3xl font-extrabold mt-1">{s.value}</div>
          </Card>
        ))}
      </div>

      <Card className="p-5 rounded-2xl mt-6 gradient-hero text-primary-foreground">
        <div className="grid md:grid-cols-3 gap-6 items-center">
          <div>
            <div className="text-sm opacity-90">❤️ Taxa de resolução da cidade</div>
            <div className="text-5xl font-extrabold mt-1">{resolutionRate}%</div>
            <div className="text-sm opacity-90 mt-1">de {total} demandas registradas</div>
          </div>
          <div className="md:col-span-2">
            <div className="h-3 rounded-full bg-white/20 overflow-hidden">
              <div className="h-full bg-card" style={{ width: `${resolutionRate}%` }} />
            </div>
            <div className="grid grid-cols-3 mt-3 text-xs opacity-90">
              <div>📢 {open} abertas</div>
              <div>✅ {resolved} resolvidas</div>
              <div>🔥 {critical} críticas</div>
            </div>
          </div>
        </div>
      </Card>

      <div className="mt-8">
        <div className="flex items-end justify-between mb-3">
          <h2 className="text-xl font-bold">🗺️ Heatmap principal</h2>
          <HeatmapLegend />
        </div>
        <CityMap data={mapData} height={CITY_MAP_HEIGHT.embedded} zoom={12} />
      </div>

      <div className="grid md:grid-cols-2 gap-6 mt-10">
        <Card className="p-5 rounded-2xl">
          <h3 className="font-bold mb-3">🚨 Bairros mais problemáticos</h3>
          <ul className="space-y-2">
            {topCriticalHoods.map((n, i) => (
              <li key={n.id}>
                <Link to={`/bairro/${n.slug}`} className="flex items-center justify-between rounded-xl px-3 py-2 hover:bg-muted">
                  <span className="flex items-center gap-2"><span className="font-bold text-muted-foreground">#{i+1}</span> {n.name}</span>
                  <Badge variant="secondary" className="rounded-full">🔥 {Math.round(n.score)}</Badge>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="p-5 rounded-2xl">
          <h3 className="font-bold mb-3">🏆 Bairros com mais resolução</h3>
          <ul className="space-y-2">
            {topResolvedHoods.map((n, i) => (
              <li key={n.id}>
                <Link to={`/bairro/${n.slug}`} className="flex items-center justify-between rounded-xl px-3 py-2 hover:bg-muted">
                  <span className="flex items-center gap-2"><span className="font-bold text-muted-foreground">#{i+1}</span> {n.name}</span>
                  <Badge className="rounded-full bg-success-soft text-success border-0">✅ {n.resolved}</Badge>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="p-5 rounded-2xl mt-6">
        <h3 className="font-bold mb-4">🏷️ Temas críticos da semana</h3>
        <div className="space-y-3">
          {topCats.map((c) => {
            const pct = total ? Math.round((c.count / total) * 100) : 0;
            return (
              <div key={c.id}>
                <div className="flex items-center justify-between text-sm mb-1">
                  <Link to={`/temas/${c.slug}`} className="font-medium hover:text-primary">{c.emoji} {c.name}</Link>
                  <span className="text-muted-foreground">{c.count} ({pct}%)</span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div className="h-full gradient-hero" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
