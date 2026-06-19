import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ReportCard } from "@/components/reports/ReportCard";
import { Card } from "@/components/ui/card";

export default function ThemeDetail() {
  const { slug } = useParams<{ slug: string }>();

  const { data: category } = useQuery({
    queryKey: ["category", slug],
    queryFn: async () => {
      const { data } = await supabase.from("categories").select("*").eq("slug", slug!).maybeSingle();
      return data;
    },
    enabled: !!slug,
  });

  const { data: reports = [] } = useQuery({
    queryKey: ["reports-by-cat", slug],
    queryFn: async () => {
      if (!category) return [];
      const { data } = await supabase
        .from("reports")
        .select("*, categories(name, emoji, slug), neighborhoods(name, slug)")
        .eq("category_id", category.id)
        .order("priority_score", { ascending: false });
      return data ?? [];
    },
    enabled: !!category,
  });

  if (!category) return <div className="container py-16"><div className="h-32 bg-muted rounded-2xl animate-pulse-soft" /></div>;

  const open = reports.filter((r) => r.status !== "resolvida").length;
  const resolved = reports.filter((r) => r.status === "resolvida").length;
  const critical = reports.filter((r) => r.priority_label === "critica").length;
  const hoods = new Set(reports.map((r: any) => r.neighborhoods?.name).filter(Boolean));

  return (
    <div className="container py-10">
      <Link to="/temas" className="text-sm text-muted-foreground hover:text-foreground">← Todos os temas</Link>
      <div className="mt-3 flex items-center gap-4">
        <div className="text-5xl">{category.emoji}</div>
        <div>
          <div className="text-xs uppercase tracking-wider font-semibold text-primary">Tema urbano</div>
          <h1 className="text-3xl md:text-4xl font-bold">{category.name}</h1>
        </div>
      </div>

      <div className="grid sm:grid-cols-4 gap-3 mt-6">
        <Card className="p-4 rounded-2xl"><div className="text-xs text-muted-foreground">📢 Abertas</div><div className="text-2xl font-extrabold">{open}</div></Card>
        <Card className="p-4 rounded-2xl"><div className="text-xs text-muted-foreground">✅ Resolvidas</div><div className="text-2xl font-extrabold">{resolved}</div></Card>
        <Card className="p-4 rounded-2xl"><div className="text-xs text-muted-foreground">🔥 Críticas</div><div className="text-2xl font-extrabold">{critical}</div></Card>
        <Card className="p-4 rounded-2xl"><div className="text-xs text-muted-foreground">📍 Bairros afetados</div><div className="text-2xl font-extrabold">{hoods.size}</div></Card>
      </div>

      <h2 className="text-xl font-bold mt-10 mb-4">Denúncias deste tema</h2>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {reports.map((r, i) => <ReportCard key={r.id} report={r as any} index={i} />)}
      </div>
    </div>
  );
}
