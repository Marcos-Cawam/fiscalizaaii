import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ReportCard } from "@/components/reports/ReportCard";

export default function NeighborhoodDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [filter, setFilter] = useState<"all" | "recent" | "critical" | "resolved" | "supported">("all");

  const { data: hood } = useQuery({
    queryKey: ["hood", slug],
    queryFn: async () => {
      const { data } = await supabase.from("neighborhoods").select("*").eq("slug", slug!).maybeSingle();
      return data;
    },
    enabled: !!slug,
  });

  const { data: reports = [] } = useQuery({
    queryKey: ["reports-by-hood", slug],
    queryFn: async () => {
      if (!hood) return [];
      const { data } = await supabase
        .from("reports")
        .select("*, categories(name, emoji, slug), neighborhoods(name, slug)")
        .eq("neighborhood_id", hood.id)
        .order("created_at", { ascending: false });
      return data ?? [];
    },
    enabled: !!hood,
  });

  if (!hood) return <div className="container py-16"><div className="h-32 bg-muted rounded-2xl animate-pulse-soft" /></div>;

  const open = reports.filter((r) => r.status !== "resolvida").length;
  const resolved = reports.filter((r) => r.status === "resolvida").length;
  const critical = reports.filter((r) => r.priority_label === "critica").length;

  // top categories
  const byCat: Record<string, number> = {};
  reports.forEach((r: any) => {
    const k = r.categories?.name;
    if (k) byCat[k] = (byCat[k] ?? 0) + 1;
  });
  const topCats = Object.entries(byCat).sort((a, b) => b[1] - a[1]).slice(0, 5);

  const score = Math.min(100, open * 8 + critical * 15 - resolved * 4);
  const level = score >= 75 ? { label: "Crítico", emoji: "🔴", className: "text-destructive" }
              : score >= 50 ? { label: "Alta atenção", emoji: "🟠", className: "text-orange-600" }
              : score >= 25 ? { label: "Atenção", emoji: "🟡", className: "text-amber-600" }
                            : { label: "Tranquilo", emoji: "🟢", className: "text-success" };

  let filtered = reports;
  if (filter === "recent") filtered = [...reports].slice(0, 30);
  else if (filter === "critical") filtered = reports.filter((r) => r.priority_label === "critica");
  else if (filter === "resolved") filtered = reports.filter((r) => r.status === "resolvida");
  else if (filter === "supported") filtered = [...reports].sort((a, b) => b.support_count - a.support_count);

  return (
    <div>
      {/* Hero */}
      <section className="gradient-mesh">
        <div className="container py-12">
          <Link to="/mapa" className="text-sm text-muted-foreground hover:text-foreground">← Voltar ao mapa</Link>
          <div className="mt-3 flex items-end justify-between gap-4 flex-wrap">
            <div>
              <div className="text-xs uppercase tracking-wider font-semibold text-primary">📍 Bairro</div>
              <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">{hood.name}</h1>
              <div className="mt-2 text-sm text-muted-foreground">Região {hood.region ?? "Campinas"}</div>
            </div>
            <Badge className={`rounded-full text-sm bg-card border ${level.className}`}>
              {level.emoji} {level.label}
            </Badge>
          </div>

          <div className="grid sm:grid-cols-4 gap-3 mt-6">
            <Card className="p-4 rounded-2xl"><div className="text-xs text-muted-foreground">📢 Abertas</div><div className="text-2xl font-extrabold">{open}</div></Card>
            <Card className="p-4 rounded-2xl"><div className="text-xs text-muted-foreground">✅ Resolvidas</div><div className="text-2xl font-extrabold">{resolved}</div></Card>
            <Card className="p-4 rounded-2xl"><div className="text-xs text-muted-foreground">🔥 Críticas</div><div className="text-2xl font-extrabold">{critical}</div></Card>
            <Card className="p-4 rounded-2xl"><div className="text-xs text-muted-foreground">📊 Índice de criticidade</div><div className="text-2xl font-extrabold">{Math.round(score)}</div></Card>
          </div>
        </div>
      </section>

      <section className="container py-10 grid md:grid-cols-[1fr_280px] gap-8">
        <div>
          <div className="flex flex-wrap gap-2 mb-5">
            {[
              { id: "all", label: "Todos" },
              { id: "recent", label: "🆕 Recentes" },
              { id: "critical", label: "🔥 Críticas" },
              { id: "resolved", label: "✅ Resolvidas" },
              { id: "supported", label: "🤝 Mais apoiadas" },
            ].map((f) => (
              <Button key={f.id} size="sm" variant={filter === f.id ? "default" : "outline"} className={`rounded-full ${filter === f.id ? "gradient-hero text-primary-foreground" : ""}`} onClick={() => setFilter(f.id as any)}>
                {f.label}
              </Button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <Card className="p-10 rounded-2xl text-center text-muted-foreground">Nenhuma denúncia neste filtro.</Card>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {filtered.map((r, i) => <ReportCard key={r.id} report={r as any} index={i} />)}
            </div>
          )}
        </div>

        <aside className="space-y-4">
          <Card className="p-5 rounded-2xl">
            <div className="text-xs uppercase tracking-wider font-semibold text-primary mb-3">🔥 Temas mais recorrentes</div>
            {topCats.length === 0 ? (
              <div className="text-sm text-muted-foreground">Sem dados.</div>
            ) : (
              <ul className="space-y-2">
                {topCats.map(([name, count]) => (
                  <li key={name} className="flex items-center justify-between text-sm">
                    <span>{name}</span>
                    <Badge variant="secondary" className="rounded-full">{count}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Card className="p-5 rounded-2xl gradient-hero text-primary-foreground">
            <div className="text-sm opacity-90">❤️ Faz parte deste bairro?</div>
            <div className="font-bold mt-1">Registre o que está acontecendo na sua rua</div>
            <Link to="/denuncias/nova">
              <Button size="sm" className="mt-4 rounded-full bg-card text-foreground hover:bg-card/90 w-full">📢 Registrar</Button>
            </Link>
          </Card>
        </aside>
      </section>
    </div>
  );
}
