import { useEffect, useRef, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Camera, Check, Pencil, Trash2, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ReportCard } from "@/components/reports/ReportCard";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { readFilePreview, removeAvatar, uploadAvatar } from "@/lib/avatar";

type ProfileRow = {
  id: string;
  user_id: string;
  nome: string | null;
  email: string | null;
  avatar_url: string | null;
};

type ProfileForm = {
  nome: string;
  email: string;
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

const emptyForm = (email = ""): ProfileForm => ({
  nome: "",
  email,
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
});

export default function Profile() {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<ProfileForm>(emptyForm());
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate("/auth");
  }, [loading, user, navigate]);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("users_profile")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        setProfile(data);
        setForm({
          ...emptyForm(user.email ?? ""),
          nome: data?.nome ?? "",
        });
      });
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

  function resetAvatarDraft() {
    setAvatarFile(null);
    setAvatarPreview(null);
    setRemovePhoto(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function startEditing() {
    if (!user) return;
    setForm({
      ...emptyForm(user.email ?? ""),
      nome: profile?.nome ?? "",
    });
    resetAvatarDraft();
    setEditing(true);
  }

  function cancelEditing() {
    setForm({
      ...emptyForm(user?.email ?? ""),
      nome: profile?.nome ?? "",
    });
    resetAvatarDraft();
    setEditing(false);
  }

  async function handleAvatarPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const preview = await readFilePreview(file);
      setAvatarFile(file);
      setAvatarPreview(preview);
      setRemovePhoto(false);
    } catch {
      toast.error("Não foi possível carregar a imagem.");
    }
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;

    const nome = form.nome.trim().slice(0, 80);
    const email = form.email.trim().toLowerCase();
    const emailChanged = email !== (user.email ?? "").toLowerCase();
    const wantsPasswordChange = Boolean(form.newPassword || form.currentPassword || form.confirmPassword);

    if (nome.length < 2) {
      toast.error("O nome deve ter pelo menos 2 caracteres.");
      return;
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Informe um e-mail válido.");
      return;
    }

    if (wantsPasswordChange) {
      if (!form.currentPassword) {
        toast.error("Informe a senha atual para alterar a senha.");
        return;
      }
      if (form.newPassword.length < 6) {
        toast.error("A nova senha deve ter pelo menos 6 caracteres.");
        return;
      }
      if (form.newPassword !== form.confirmPassword) {
        toast.error("A confirmação da senha não confere.");
        return;
      }
    }

    setSaving(true);

    try {
      if (wantsPasswordChange) {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: user.email!,
          password: form.currentPassword,
        });
        if (signInError) {
          toast.error("Senha atual incorreta.");
          return;
        }

        const { error: passwordError } = await supabase.auth.updateUser({
          password: form.newPassword,
        });
        if (passwordError) {
          toast.error(passwordError.message);
          return;
        }
      }

      if (emailChanged) {
        const { error: emailError } = await supabase.auth.updateUser({ email });
        if (emailError) {
          toast.error(emailError.message);
          return;
        }
        toast.info("Enviamos um link de confirmação para o novo e-mail.");
      }

      let avatar_url = profile?.avatar_url ?? null;

      if (removePhoto) {
        await removeAvatar(user.id);
        avatar_url = null;
      } else if (avatarFile) {
        avatar_url = await uploadAvatar(user.id, avatarFile);
      }

      const profileEmail = emailChanged ? user.email : email;

      const { data, error } = await supabase
        .from("users_profile")
        .upsert(
          {
            user_id: user.id,
            nome,
            email: profileEmail,
            avatar_url,
          },
          { onConflict: "user_id" }
        )
        .select("*")
        .single();

      if (error) {
        toast.error("Não foi possível salvar o perfil.");
        return;
      }

      setProfile(data);
      setEditing(false);
      resetAvatarDraft();
      setForm({ ...emptyForm(emailChanged ? user.email ?? email : email), nome });

      if (wantsPasswordChange) {
        toast.success("Senha atualizada com sucesso!");
      } else if (!emailChanged) {
        toast.success("Perfil atualizado!");
      } else {
        toast.success("Perfil salvo! Confirme o novo e-mail para concluir a alteração.");
      }

      qc.invalidateQueries({ queryKey: ["my-reports"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao salvar o perfil.");
    } finally {
      setSaving(false);
    }
  }

  if (!user) return null;

  const displayName = profile?.nome ?? user.email ?? "Usuário";
  const initial = displayName[0]?.toUpperCase() ?? "U";
  const shownAvatar = avatarPreview ?? (removePhoto ? null : profile?.avatar_url);

  return (
    <div className="container py-10 max-w-5xl">
      <Card className="p-6 rounded-2xl border-border/60">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              {shownAvatar ? (
                <img
                  src={shownAvatar}
                  alt={displayName}
                  className="h-16 w-16 rounded-full object-cover ring-2 ring-primary/20"
                />
              ) : (
                <div className="grid h-16 w-16 place-items-center rounded-full gradient-hero text-primary-foreground font-bold text-xl">
                  {initial}
                </div>
              )}
              {editing && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute -bottom-1 -right-1 grid h-8 w-8 place-items-center rounded-full bg-primary text-primary-foreground shadow-md hover:opacity-90"
                  aria-label="Alterar foto"
                >
                  <Camera className="h-4 w-4" />
                </button>
              )}
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider font-semibold text-primary">Perfil</div>
              {!editing ? (
                <>
                  <div className="font-bold text-xl">{displayName}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{user.email}</div>
                </>
              ) : (
                <div className="text-sm text-muted-foreground mt-1">Edite seus dados abaixo</div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {!editing ? (
              <>
                <Button variant="outline" className="rounded-full" onClick={startEditing}>
                  <Pencil className="mr-2 h-4 w-4" />
                  Editar perfil
                </Button>
                <Button
                  variant="outline"
                  className="rounded-full"
                  onClick={() => {
                    signOut();
                    navigate("/");
                  }}
                >
                  Sair
                </Button>
              </>
            ) : (
              <>
                <Button type="button" variant="outline" className="rounded-full" onClick={cancelEditing} disabled={saving}>
                  <X className="mr-2 h-4 w-4" />
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  form="profile-form"
                  className="rounded-full gradient-hero text-primary-foreground"
                  disabled={saving}
                >
                  <Check className="mr-2 h-4 w-4" />
                  {saving ? "Salvando..." : "Salvar"}
                </Button>
              </>
            )}
          </div>
        </div>

        {editing && (
          <form id="profile-form" onSubmit={saveProfile} className="mt-6 pt-6 border-t border-border/60 space-y-6">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={handleAvatarPick}
            />

            <div className="flex flex-wrap items-center gap-3">
              <Button type="button" variant="outline" className="rounded-full" onClick={() => fileInputRef.current?.click()}>
                <Camera className="mr-2 h-4 w-4" />
                {shownAvatar ? "Trocar foto" : "Adicionar foto"}
              </Button>
              {(shownAvatar || profile?.avatar_url) && (
                <Button
                  type="button"
                  variant="ghost"
                  className="rounded-full text-destructive hover:text-destructive"
                  onClick={() => {
                    setAvatarFile(null);
                    setAvatarPreview(null);
                    setRemovePhoto(true);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Remover foto
                </Button>
              )}
              <span className="text-xs text-muted-foreground">JPG, PNG, WEBP ou GIF · máx. 2 MB</span>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="nome">Nome</Label>
                <Input
                  id="nome"
                  className="rounded-xl mt-1.5"
                  value={form.nome}
                  onChange={(e) => setForm({ ...form, nome: e.target.value })}
                  placeholder="Seu nome"
                  maxLength={80}
                  required
                />
              </div>
              <div>
                <Label htmlFor="email">E-mail</Label>
                <Input
                  id="email"
                  className="rounded-xl mt-1.5"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="seu@email.com"
                  maxLength={255}
                  required
                />
                <p className="text-xs text-muted-foreground mt-1.5">
                  Se alterar o e-mail, enviaremos um link de confirmação.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-border/60 bg-muted/30 p-4 space-y-4">
              <div>
                <div className="text-sm font-semibold">Alterar senha</div>
                <p className="text-xs text-muted-foreground mt-1">Deixe em branco se não quiser mudar.</p>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <Label htmlFor="currentPassword">Senha atual</Label>
                  <Input
                    id="currentPassword"
                    className="rounded-xl mt-1.5"
                    type="password"
                    value={form.currentPassword}
                    onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
                    autoComplete="current-password"
                  />
                </div>
                <div>
                  <Label htmlFor="newPassword">Nova senha</Label>
                  <Input
                    id="newPassword"
                    className="rounded-xl mt-1.5"
                    type="password"
                    value={form.newPassword}
                    onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
                    autoComplete="new-password"
                  />
                </div>
                <div>
                  <Label htmlFor="confirmPassword">Confirmar senha</Label>
                  <Input
                    id="confirmPassword"
                    className="rounded-xl mt-1.5"
                    type="password"
                    value={form.confirmPassword}
                    onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                    autoComplete="new-password"
                  />
                </div>
              </div>
            </div>
          </form>
        )}
      </Card>

      <div className="flex items-center justify-between mt-10 mb-4">
        <h2 className="text-xl font-bold">Minhas denúncias</h2>
        <Link to="/denuncias/nova">
          <Button className="rounded-full gradient-hero text-primary-foreground">Nova denúncia</Button>
        </Link>
      </div>

      {myReports.length === 0 ? (
        <Card className="p-10 rounded-2xl text-center">
          <div className="text-4xl mb-2">📭</div>
          <div className="font-semibold">Você ainda não registrou denúncias.</div>
          <div className="text-sm text-muted-foreground mt-1">Que tal começar agora?</div>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {myReports.map((r, i) => (
            <ReportCard key={r.id} report={r as any} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
