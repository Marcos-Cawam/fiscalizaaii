import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet.heat";
import { useNavigate } from "react-router-dom";

// Fix default marker icons (not needed since we don't use them, but safe)
delete (L.Icon.Default.prototype as any)._getIconUrl;

export type MapNeighborhood = {
  id: string;
  slug: string;
  name: string;
  lat: number;
  lng: number;
  open: number;
  resolved: number;
  critical: number;
  score: number; // 0-100 criticality
};

export const CITY_MAP_HEIGHT = {
  default: "85vh",
  page: "90vh",
  embedded: "80vh",
} as const;

const CAMPINAS_CENTER: [number, number] = [-22.9056, -47.0608];

function criticalityColor(score: number): string {
  if (score >= 75) return "#ef4444";
  if (score >= 50) return "#f97316";
  if (score >= 25) return "#eab308";
  return "#22c55e";
}

function refreshMapSize(map: L.Map) {
  map.invalidateSize({ animate: false });
}

export function CityMap({
  data,
  height = CITY_MAP_HEIGHT.default,
  zoom = 12,
}: {
  data: MapNeighborhood[];
  height?: string;
  zoom?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const container = ref.current;
    if (!container || mapRef.current) return;

    const map = L.map(container, {
      center: CAMPINAS_CENTER,
      zoom,
      zoomControl: true,
      scrollWheelZoom: true,
    });
    mapRef.current = map;

    L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
      attribution: "&copy; OpenStreetMap &copy; CARTO",
      maxZoom: 19,
    }).addTo(map);

    const syncSize = () => refreshMapSize(map);
    requestAnimationFrame(syncSize);
    window.setTimeout(syncSize, 100);

    const observer = new ResizeObserver(syncSize);
    observer.observe(container);

    return () => {
      observer.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, [zoom]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const layers: L.Layer[] = [];

    const heatPoints: [number, number, number][] = data
      .filter((n) => n.open + n.resolved > 0)
      .map((n) => [n.lat, n.lng, Math.max(0.2, n.score / 100)]);

    if (heatPoints.length) {
      // @ts-ignore - leaflet.heat extends L
      const heat = L.heatLayer(heatPoints, {
        radius: 55,
        blur: 45,
        maxZoom: 14,
        max: 1,
        minOpacity: 0.35,
        gradient: {
          0.0: "#22c55e",
          0.4: "#eab308",
          0.7: "#f97316",
          1.0: "#ef4444",
        },
      });
      heat.addTo(map);
      layers.push(heat);
    }

    data.forEach((n) => {
      const color = criticalityColor(n.score);
      const radius = 8 + Math.min(18, (n.open + n.critical * 2) * 0.7);

      const circle = L.circleMarker([n.lat, n.lng], {
        radius,
        fillColor: color,
        color: "#fff",
        weight: 2,
        opacity: 1,
        fillOpacity: 0.85,
      });

      circle.bindTooltip(
        `<div style="font-weight:600;font-size:0.85rem;margin-bottom:2px">📍 ${n.name}</div>
         <div style="font-size:0.72rem;color:#666">
           📢 ${n.open} abertas · ✅ ${n.resolved} resolvidas · 🔥 ${n.critical} críticas
         </div>`,
        { direction: "top", offset: [0, -radius - 2], opacity: 1, className: "leaflet-rich-tooltip" }
      );

      circle.on("click", () => navigate(`/bairro/${n.slug}`));
      circle.on("mouseover", () => circle.setStyle({ weight: 3, fillOpacity: 1 }));
      circle.on("mouseout", () => circle.setStyle({ weight: 2, fillOpacity: 0.85 }));

      circle.addTo(map);
      layers.push(circle);
    });

    refreshMapSize(map);

    return () => layers.forEach((l) => map.removeLayer(l));
  }, [data, navigate]);

  return (
    <div
      ref={ref}
      className="city-map w-full rounded-2xl overflow-hidden shadow-float border border-border/60"
      style={{ height, minHeight: height }}
    />
  );
}

export function HeatmapLegend() {
  const items = [
    { color: "bg-success", label: "🟢 Resolvido" },
    { color: "bg-crit-med", label: "🟡 Atenção" },
    { color: "bg-crit-high", label: "🟠 Crítico" },
    { color: "bg-crit-critical", label: "🔴 Alta concentração" },
  ];
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((i) => (
        <div key={i.label} className="flex items-center gap-2 rounded-full bg-card border border-border/60 px-3 py-1.5 text-xs shadow-sm">
          <span className={`h-2.5 w-2.5 rounded-full ${i.color}`} />
          {i.label}
        </div>
      ))}
    </div>
  );
}
