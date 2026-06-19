import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ReportCard } from "@/components/reports/ReportCard";
import { useReports, useCategories, useNeighborhoods } from "@/hooks/useFiscalizAi";

export default function ReportsList() {
  const [neighborhoodId, setNeighborhoodId] = useState<string>("all");
  const [categoryId, setCategoryId] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");
  const [sort, setSort] = useState<"recent" | "supported" | "critical">("recent");

  const { data: categories = [] } = useCategories();
  const { data: hoods = [] } = useNeighborhoods();
  const { data: reports = [], isLoading } = useReports({
    neighborhoodId: neighborhoodId === "all" ? undefined : neighborhoodId,
    categoryId: categoryId === "all" ? undefined : categoryId,
    status: status === "all" ? undefined : status,
    sort,
  });

  return (
    <div className="container py-8 md:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <div className="text-xs uppercase tracking-wider font-semibold text-primary">📢 Feed de Denúncias</div>
          <h1 className="text-3xl md:text-4xl font-bold mt-1">Problemas relatados pela cidade</h1>
        </div>
        <Link to="/denuncias/nova">
          <Button className="rounded-full gradient-hero text-primary-foreground">
            <Plus className="mr-2 h-4 w-4" /> Nova denúncia
          </Button>
        </Link>
      </div>

      <Card className="p-4 rounded-2xl mb-6 border-border/60">
        <div className="flex items-center gap-2 text-sm font-medium mb-3">
          <SlidersHorizontal className="h-4 w-4 text-muted-foreground" /> Filtros
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
          <Select value={neighborhoodId} onValueChange={setNeighborhoodId}>
            <SelectTrigger className="rounded-xl"><SelectValue placeholder="Bairro" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">📍 Todos os bairros</SelectItem>
              {hoods.map((h) => <SelectItem key={h.id} value={h.id}>{h.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={categoryId} onValueChange={setCategoryId}>
            <SelectTrigger className="rounded-xl"><SelectValue placeholder="Categoria" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">🏷️ Todas as categorias</SelectItem>
              {categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.emoji} {c.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="rounded-xl"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os status</SelectItem>
              <SelectItem value="aberta">📢 Abertas</SelectItem>
              <SelectItem value="em_analise">⏳ Em análise</SelectItem>
              <SelectItem value="resolvida">✅ Resolvidas</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={(v) => setSort(v as any)}>
            <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="recent">🆕 Mais recentes</SelectItem>
              <SelectItem value="supported">🤝 Mais apoiadas</SelectItem>
              <SelectItem value="critical">🔥 Mais críticas</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-64 rounded-2xl bg-muted animate-pulse-soft" />
          ))}
        </div>
      ) : reports.length === 0 ? (
        <Card className="p-12 rounded-2xl text-center">
          <div className="text-5xl mb-3">🔍</div>
          <div className="font-semibold">Nenhuma denúncia encontrada</div>
          <div className="text-sm text-muted-foreground mt-1">Ajuste os filtros ou registre a primeira sobre este tema.</div>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reports.map((r, i) => <ReportCard key={r.id} report={r as any} index={i} />)}
        </div>
      )}
    </div>
  );
}
