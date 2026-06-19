export const statusLabel: Record<string, { label: string; emoji: string; className: string }> = {
  aberta: { label: "Aberta", emoji: "📢", className: "bg-primary-soft text-primary" },
  em_analise: { label: "Em análise", emoji: "⏳", className: "bg-accent-soft text-accent-foreground" },
  resolvida: { label: "Resolvida", emoji: "✅", className: "bg-success-soft text-success" },
};

export const priorityLabel: Record<string, { label: string; emoji: string; className: string; dot: string }> = {
  baixa: { label: "Baixa", emoji: "🟢", className: "text-success bg-success-soft", dot: "bg-success" },
  media: { label: "Média", emoji: "🟡", className: "text-amber-700 bg-amber-100", dot: "bg-crit-med" },
  alta: { label: "Alta", emoji: "🟠", className: "text-orange-700 bg-orange-100", dot: "bg-crit-high" },
  critica: { label: "Crítica", emoji: "🔴", className: "text-destructive bg-destructive/10", dot: "bg-crit-critical" },
};

export function timeAgo(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const s = Math.floor((Date.now() - d.getTime()) / 1000);
  if (s < 60) return "agora";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  const days = Math.floor(h / 24);
  if (days < 7) return `${days}d`;
  if (days < 30) return `${Math.floor(days / 7)}sem`;
  return d.toLocaleDateString("pt-BR");
}
