import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { statusLabel, priorityLabel, timeAgo } from "@/lib/format";

export type ReportRow = {
  id: string;
  title: string;
  description: string;
  status: string;
  priority_label: string;
  support_count: number;
  created_at: string;
  image_url: string | null;
  categories?: { name: string; emoji: string; slug: string } | null;
  neighborhoods?: { name: string; slug: string } | null;
};

export function ReportCard({ report, index = 0 }: { report: ReportRow; index?: number }) {
  const status = statusLabel[report.status] ?? statusLabel.aberta;
  const prio = priorityLabel[report.priority_label] ?? priorityLabel.baixa;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.04, 0.3), duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    >
      <Link to={`/denuncias/${report.id}`} className="block group">
        <Card className="overflow-hidden border-border/70 rounded-2xl shadow-sm hover:shadow-float hover:-translate-y-0.5 transition-all duration-300">
          {report.image_url && (
            <div className="aspect-video overflow-hidden bg-muted">
              <img src={report.image_url} alt={report.title} loading="lazy" className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
            </div>
          )}
          <div className="p-5 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {report.categories && (
                <Badge variant="secondary" className="rounded-full text-xs">
                  {report.categories.emoji} {report.categories.name}
                </Badge>
              )}
              <Badge className={`rounded-full text-xs ${status.className} border-0`}>
                {status.emoji} {status.label}
              </Badge>
              <Badge className={`rounded-full text-xs ${prio.className} border-0`}>
                {prio.emoji} {prio.label}
              </Badge>
            </div>
            <h3 className="font-semibold leading-snug line-clamp-2 group-hover:text-primary transition-colors">
              {report.title}
            </h3>
            <p className="text-sm text-muted-foreground line-clamp-2">{report.description}</p>
            <div className="flex items-center justify-between pt-2 border-t border-border/60 text-xs text-muted-foreground">
              <span>📍 {report.neighborhoods?.name ?? "—"}</span>
              <span className="flex items-center gap-3">
                <span className="font-semibold text-foreground">🤝 {report.support_count}</span>
                <span>{timeAgo(report.created_at)}</span>
              </span>
            </div>
          </div>
        </Card>
      </Link>
    </motion.div>
  );
}
