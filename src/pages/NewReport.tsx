import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCategories, useNeighborhoods } from "@/hooks/useFiscalizAi";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import SatisfactionSlider, { getSatisfactionLevel } from "@/components/reports/SatisfactionSlider";

const schema = z.object({
  title: z.string().trim().min(5, "Título precisa ter pelo menos 5 caracteres").max(120),
  description: z.string().trim().min(15, "Descreva o problema com mais detalhes").max(2000),
  category_id: z.string().uuid("Selecione uma categoria"),
  neighborhood_id: z.string().uuid("Selecione um bairro"),
  image_url: z.string().url().max(500).optional().or(z.literal("")),
});

export default function NewReport() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { data: categories = [] } = useCategories();
  const { data: hoods = [] } = useNeighborhoods();

  const [form, setForm] = useState({ title: "", description: "", category_id: "", neighborhood_id: "", image_url: "" });
  const [satisfaction, setSatisfaction] = useState<number>(50);
  const [submitting, setSubmitting] = useState(false);

  if (!loading && !user) {
    return (
      <div className="container py-16 max-w-md mx-auto text-center">
        <div className="text-5xl mb-3">🔒</div>
        <h1 className="text-2xl font-bold">Entre para registrar uma denúncia</h1>
        <p className="text-muted-foreground mt-2">Você precisa estar autenticado para participar.</p>
        <Button className="mt-6 rounded-full gradient-hero text-primary-foreground" onClick={() => navigate("/auth?redirect=/denuncias/nova")}>
          Fazer login
        </Button>
      </div>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }
    setSubmitting(true);
    const level = getSatisfactionLevel(satisfaction);
    const { data, error } = await supabase
      .from("reports")
      .insert({
        title: parsed.data.title,
        description: parsed.data.description,
        category_id: parsed.data.category_id,
        neighborhood_id: parsed.data.neighborhood_id,
        image_url: parsed.data.image_url || null,
        user_id: user!.id,
        satisfaction_score: satisfaction,
        satisfaction_label: level.label,
      })
      .select("id")
      .single();
    setSubmitting(false);
    if (error) { toast.error("Erro ao registrar: " + error.message); return; }
    toast.success("📢 Denúncia registrada! Obrigado por participar.");
    navigate(`/denuncias/${data.id}`);
  }

  return (
    <div className="container py-10 max-w-2xl">
      <div className="text-xs uppercase tracking-wider font-semibold text-primary">📢 Nova denúncia</div>
      <h1 className="text-3xl md:text-4xl font-bold mt-1 mb-2">Conte o que está acontecendo</h1>
      <p className="text-muted-foreground mb-6">Quanto mais detalhes, maior a chance de mobilizar outras pessoas e a prefeitura.</p>

      <Card className="p-6 rounded-2xl border-border/60">
        <form onSubmit={submit} className="space-y-5">
          <div>
            <Label htmlFor="title">Título *</Label>
            <Input id="title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Ex: Buraco enorme na Av. Brasil" className="rounded-xl mt-1.5" maxLength={120} />
          </div>
          <div>
            <Label htmlFor="description">Descrição *</Label>
            <Textarea id="description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Descreva o problema, o impacto e há quanto tempo persiste." className="rounded-xl mt-1.5 min-h-32" maxLength={2000} />
          </div>
          <SatisfactionSlider value={satisfaction} onChange={setSatisfaction} />
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label>Categoria *</Label>
              <Select value={form.category_id} onValueChange={(v) => setForm({ ...form, category_id: v })}>
                <SelectTrigger className="rounded-xl mt-1.5"><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>
                  {categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.emoji} {c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Bairro *</Label>
              <Select value={form.neighborhood_id} onValueChange={(v) => setForm({ ...form, neighborhood_id: v })}>
                <SelectTrigger className="rounded-xl mt-1.5"><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>
                  {hoods.map((h) => <SelectItem key={h.id} value={h.id}>📍 {h.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="image_url">URL da foto (opcional)</Label>
            <Input id="image_url" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="https://..." className="rounded-xl mt-1.5" maxLength={500} />
            <p className="text-xs text-muted-foreground mt-1.5">Cole o link de uma foto pública para ilustrar.</p>
          </div>
          <Button type="submit" disabled={submitting} size="lg" className="w-full rounded-full gradient-hero text-primary-foreground">
            {submitting ? "Enviando..." : "📢 Publicar denúncia"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
