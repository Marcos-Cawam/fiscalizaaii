import { CityMap, HeatmapLegend, CITY_MAP_HEIGHT } from "@/components/map/CityMap";
import { useMapData } from "@/hooks/useFiscalizAi";
import { Card } from "@/components/ui/card";

export default function MapPage() {
  const { data = [], isLoading } = useMapData();
  const totals = data.reduce(
    (acc, n) => ({ open: acc.open + n.open, resolved: acc.resolved + n.resolved, critical: acc.critical + n.critical }),
    { open: 0, resolved: 0, critical: 0 }
  );

  return (
    <div className="container py-8 md:py-12">
      <div className="mb-6">
        <div className="text-xs uppercase tracking-wider font-semibold text-primary">🗺️ Mapa de Campinas</div>
        <h1 className="text-3xl md:text-4xl font-bold mt-1">Heatmap territorial</h1>
        <p className="text-muted-foreground mt-2 max-w-2xl">
          Visualize a concentração de problemas urbanos por bairro. Clique em um ponto para acessar o panorama territorial detalhado.
        </p>
      </div>

      <div className="grid md:grid-cols-4 gap-3 mb-5">
        <Card className="p-4 rounded-2xl"><div className="text-xs text-muted-foreground">📢 Abertas</div><div className="text-2xl font-extrabold">{totals.open}</div></Card>
        <Card className="p-4 rounded-2xl"><div className="text-xs text-muted-foreground">✅ Resolvidas</div><div className="text-2xl font-extrabold">{totals.resolved}</div></Card>
        <Card className="p-4 rounded-2xl"><div className="text-xs text-muted-foreground">🔥 Críticas</div><div className="text-2xl font-extrabold">{totals.critical}</div></Card>
        <Card className="p-4 rounded-2xl"><div className="text-xs text-muted-foreground">📍 Bairros monitorados</div><div className="text-2xl font-extrabold">{data.length}</div></Card>
      </div>

      <div className="mb-4"><HeatmapLegend /></div>

      {isLoading ? (
        <div className="rounded-2xl bg-muted animate-pulse-soft" style={{ height: CITY_MAP_HEIGHT.page, minHeight: CITY_MAP_HEIGHT.page }} />
      ) : (
        <CityMap key="campinas-map" data={data} height={CITY_MAP_HEIGHT.page} zoom={12} />
      )}
    </div>
  );
}
