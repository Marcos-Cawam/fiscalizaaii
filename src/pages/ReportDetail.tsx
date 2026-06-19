import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { statusLabel, priorityLabel, timeAgo } from "@/lib/format";
import { getSupabaseErrorMessage } from "@/lib/utils";
import { useAuth } from "@/lib/auth";

export default function ReportDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [comment, setComment] = useState("");
  const [supported, setSupported] = useState(false);
  const [showCheer, setShowCheer] = useState(false);

  const { data: report, isLoading } = useQuery({
    queryKey: ["report", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("reports")
        .select("*, categories(name, emoji, slug), neighborhoods(name, slug)")
        .eq("id", id!)
        .maybeSingle();
      if (error) throw error;
      if (!data) return null;
      let profile: any = null;
      if (data.user_id) {
        const { data: p } = await supabase
          .from("users_profile")
          .select("nome, avatar_url")
          .eq("user_id", data.user_id)
          .maybeSingle();
        profile = p;
      }
      return { ...data, users_profile: profile } as any;
    },
    enabled: !!id,
  });

  const { data: comments = [] } = useQuery({
    queryKey: ["comments", id],
    queryFn: async () => {
      const { data } = await supabase
        .from("comments")
        .select("*")
        .eq("report_id", id!)
        .order("created_at", { ascending: false });
      if (!data || data.length === 0) return [];
      const userIds = Array.from(new Set(data.map((c: any) => c.user_id).filter(Boolean)));
      let profileMap = new Map<string, any>();
      if (userIds.length) {
        const { data: profiles } = await supabase
          .from("users_profile")
          .select("user_id, nome, avatar_url")
          .in("user_id", userIds);
        profileMap = new Map((profiles ?? []).map((p: any) => [p.user_id, p]));
      }
      return data.map((c: any) => ({ ...c, users_profile: profileMap.get(c.user_id) ?? null }));
    },
    enabled: !!id,
  });

  useEffect(() => {
    if (!user || !id) { setSupported(false); return; }
    supabase.from("supports").select("id").eq("report_id", id).eq("user_id", user.id).maybeSingle()
      .then(({ data }) => setSupported(!!data));
  }, [user, id]);

  async function toggleSupport() {
    if (!user) { toast.error("Entre para apoiar essa demanda"); return; }
    if (supported) {
      const { error } = await supabase.from("supports").delete().eq("report_id", id!).eq("user_id", user.id);
      const msg = getSupabaseErrorMessage(error);
      if (msg) { toast.error(msg); return; }
      setSupported(false);
    } else {
      const { error } = await supabase.from("supports").insert({ report_id: id!, user_id: user.id });
      const msg = getSupabaseErrorMessage(error);
      if (msg) { toast.error(msg); return; }
      setSupported(true);
      setShowCheer(true);
      setTimeout(() => setShowCheer(false), 3500);
    }
    qc.invalidateQueries({ queryKey: ["report", id] });
  }

  async function submitComment(e: React.FormEvent) {
    e.preventDefault();
    if (!user) { toast.error("Entre para comentar"); return; }
    if (comment.trim().length < 2) return;
    const { error } = await supabase.from("comments").insert({ report_id: id!, user_id: user.id, comment: comment.trim().slice(0, 500) });
    if (error) { toast.error(error.message); return; }
    setComment("");
    qc.invalidateQueries({ queryKey: ["comments", id] });
  }

  async function updateStatus(newStatus: string) {
    const { error } = await supabase.from("reports").update({ status: newStatus as any }).eq("id", id!);
    if (error) { toast.error(error.message); return; }
    toast.success("Status atualizado");
    qc.invalidateQueries({ queryKey: ["report", id] });
  }

  if (isLoading) return <div className="container py-16"><div className="h-64 bg-muted rounded-2xl animate-pulse-soft" /></div>;
  if (!report) return <div className="container py-16 text-center"><div className="text-5xl">🔍</div><h1 className="text-2xl font-bold mt-3">Denúncia não encontrada</h1></div>;

  const status = statusLabel[report.status] ?? statusLabel.aberta;
  const prio = priorityLabel[report.priority_label] ?? priorityLabel.baixa;
  const isOwner = user?.id === report.user_id;

  return (
    <div className="container py-8 max-w-4xl">
      <Link to="/denuncias" className="text-sm text-muted-foreground hover:text-foreground">← Voltar ao feed</Link>

      <Card className="mt-4 overflow-hidden rounded-2xl border-border/60">
        {report.image_url && <div className="aspect-video bg-muted"><img src={report.image_url} alt={report.title} className="h-full w-full object-cover" /></div>}
        <div className="p-6 md:p-8">
          <div className="flex flex-wrap gap-2 mb-4">
            {report.categories && (
              <Link to={`/temas/${report.categories.slug}`}>
                <Badge variant="secondary" className="rounded-full">{report.categories.emoji} {report.categories.name}</Badge>
              </Link>
            )}
            {report.neighborhoods && (
              <Link to={`/bairro/${report.neighborhoods.slug}`}>
                <Badge variant="outline" className="rounded-full">📍 {report.neighborhoods.name}</Badge>
              </Link>
            )}
            <Badge className={`rounded-full border-0 ${status.className}`}>{status.emoji} {status.label}</Badge>
            <Badge className={`rounded-full border-0 ${prio.className}`}>{prio.emoji} Prioridade {prio.label}</Badge>
          </div>

          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{report.title}</h1>
          <div className="text-xs text-muted-foreground mt-1">
            por {(report as any).users_profile?.nome ?? "Cidadão"} · {timeAgo(report.created_at)}
          </div>

          <p className="mt-5 text-foreground/90 whitespace-pre-line leading-relaxed">{report.description}</p>

          {typeof (report as any).satisfaction_score === "number" && (
            <div className="mt-6 rounded-2xl border border-border/60 p-5 bg-muted/40">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Índice de satisfação do cidadão
              </div>
              <div className="flex items-center gap-4">
                <div className="text-3xl">
                  {(report as any).satisfaction_score <= 20 ? "😡"
                    : (report as any).satisfaction_score <= 40 ? "😟"
                    : (report as any).satisfaction_score <= 60 ? "😐"
                    : (report as any).satisfaction_score <= 80 ? "🙂" : "😁"}
                </div>
                <div className="flex-1">
                  <div className="h-2 rounded-full bg-border overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${(report as any).satisfaction_score}%`,
                        background: "linear-gradient(90deg, #dc2626, #f59e0b, #16a34a)",
                      }}
                    />
                  </div>
                  <div className="text-sm font-medium mt-1.5">
                    {(report as any).satisfaction_label ?? "—"} ({(report as any).satisfaction_score}/100)
                  </div>
                </div>
              </div>
            </div>
          )}

          {report.status === "resolvida" && (
            <div className="mt-6 rounded-2xl bg-success-soft border border-success/30 p-5">
              <div className="font-bold text-success">🎉 Excelente notícia!</div>
              <div className="text-sm mt-1">Este problema foi marcado como resolvido. Obrigado a todos que apoiaram.</div>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button
              onClick={toggleSupport}
              size="lg"
              className={`rounded-full ${supported ? "bg-success text-success-foreground hover:bg-success/90" : "gradient-hero text-primary-foreground shadow-glow"}`}
            >
              🤝 {supported ? "Você apoia" : "Também enfrento isso"}
            </Button>
            <div className="text-sm text-muted-foreground">
              <span className="font-bold text-foreground text-lg">{report.support_count}</span> moradores também enfrentam isso.
            </div>
          </div>

          {showCheer && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-4 rounded-2xl bg-primary-soft border border-primary/20 p-4 text-sm">
              ❤️ Você não está sozinho. Outros moradores também relataram este problema.
            </motion.div>
          )}

          {isOwner && report.status !== "resolvida" && (
            <div className="mt-6 pt-6 border-t border-border/60">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Atualizar status</div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" className="rounded-full" onClick={() => updateStatus("em_analise")}>⏳ Em análise</Button>
                <Button size="sm" variant="outline" className="rounded-full" onClick={() => updateStatus("resolvida")}>✅ Marcar como resolvida</Button>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Comments */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold mb-3">💬 Atualizações da comunidade</h2>
        {user ? (
          <form onSubmit={submitComment} className="mb-5">
            <Textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Compartilhe uma atualização ou informação útil..."
              maxLength={500}
              className="rounded-xl"
            />
            <Button type="submit" className="mt-2 rounded-full" disabled={comment.trim().length < 2}>Publicar</Button>
          </form>
        ) : (
          <Card className="p-4 rounded-2xl mb-5 text-sm">
            <Link to="/auth" className="text-primary font-medium">Entre</Link> para comentar e apoiar esta denúncia.
          </Card>
        )}
        <div className="space-y-3">
          {comments.length === 0 ? (
            <div className="text-sm text-muted-foreground">Seja o primeiro a comentar.</div>
          ) : (
            comments.map((c: any) => (
              <Card key={c.id} className="p-4 rounded-2xl border-border/60">
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1.5">
                  <span className="font-semibold text-foreground">{c.users_profile?.nome ?? "Cidadão"}</span>
                  <span>· {timeAgo(c.created_at)}</span>
                </div>
                <p className="text-sm whitespace-pre-line">{c.comment}</p>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
