import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ReportCard } from "@/components/reports/ReportCard";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";

export default function Profile() {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    if (!loading && !user) navigate("/auth");
  }, [loading, user, navigate]);

  useEffect(() => {
    if (!user) return;
    supabase.from("users_profile").select("*").eq("user_id", user.id).maybeSingle()
      .then(({ data }) => setProfile(data));
  }, [user]);

  const { data: myReports = [] } = useQuery({
    queryKey: ["my-reports", user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("reports")
        .select("*, categories(name, emoji, slug), neighborhoods(name, slug)")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });
      return data ?? [];
    },
    enabled: !!user,
  });

  if (!user) return null;

  return (
    <div className="container py-10 max-w-5xl">
      <Card className="p-6 rounded-2xl border-border/60 flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <div className="grid h-14 w-14 place-items-center rounded-full gradient-hero text-primary-foreground font-bold text-xl">
            {(profile?.nome ?? user.email ?? "U")[0].toUpperCase()}
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider font-semibold text-primary">👤 Perfil</div>
            <div className="font-bold text-xl">{profile?.nome ?? user.email}</div>
            <div className="text-xs text-muted-foreground">{user.email}</div>
          </div>
        </div>
        <Button variant="outline" className="rounded-full" onClick={() => { signOut(); navigate("/"); }}>Sair</Button>
      </Card>

      <div className="flex items-center justify-between mt-10 mb-4">
        <h2 className="text-xl font-bold">📢 Minhas denúncias</h2>
        <Link to="/denuncias/nova"><Button className="rounded-full gradient-hero text-primary-foreground">Nova denúncia</Button></Link>
      </div>

      {myReports.length === 0 ? (
        <Card className="p-10 rounded-2xl text-center">
          <div className="text-4xl mb-2">📭</div>
          <div className="font-semibold">Você ainda não registrou denúncias.</div>
          <div className="text-sm text-muted-foreground mt-1">Que tal começar agora?</div>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {myReports.map((r, i) => <ReportCard key={r.id} report={r as any} index={i} />)}
        </div>
      )}
    </div>
  );
}
