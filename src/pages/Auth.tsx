import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";

const emailSchema = z.string().trim().email("E-mail inválido").max(255);
const passSchema = z.string().min(6, "Mínimo 6 caracteres").max(72);

function authRedirectUrl() {
  return `${window.location.origin}/auth`;
}

export default function Auth() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const redirect = params.get("redirect") ?? "/";

  const [login, setLogin] = useState({ email: "", password: "" });
  const [signup, setSignup] = useState({ nome: "", email: "", password: "" });
  const [reset, setReset] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"auth" | "reset">("auth");

  useEffect(() => {
    const hash = window.location.hash;
    if (!hash.includes("access_token")) return;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) return;
      toast.success("E-mail confirmado! Bem-vindo!");
      window.history.replaceState(null, "", "/auth");
      navigate(redirect);
    });
  }, [navigate, redirect]);

  async function signInGoogle() {
    const res = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + redirect });
    if (res.error) toast.error("Erro no login com Google");
  }

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    if (!emailSchema.safeParse(login.email).success) return toast.error("E-mail inválido");
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword(login);
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Bem-vindo de volta! 👋");
    navigate(redirect);
  }

  async function signUp(e: React.FormEvent) {
    e.preventDefault();
    const eok = emailSchema.safeParse(signup.email);
    const pok = passSchema.safeParse(signup.password);
    if (!eok.success) return toast.error(eok.error.issues[0].message);
    if (!pok.success) return toast.error(pok.error.issues[0].message);
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email: signup.email,
      password: signup.password,
      options: {
        emailRedirectTo: authRedirectUrl(),
        data: { full_name: signup.nome.trim().slice(0, 80) },
      },
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Conta criada! Verifique seu e-mail para confirmar.");
  }

  async function sendReset(e: React.FormEvent) {
    e.preventDefault();
    if (!emailSchema.safeParse(reset).success) return toast.error("E-mail inválido");
    const { error } = await supabase.auth.resetPasswordForEmail(reset, { redirectTo: authRedirectUrl() });
    if (error) return toast.error(error.message);
    toast.success("📩 Enviamos um link de recuperação para seu e-mail");
    setMode("auth");
  }

  return (
    <div className="container py-12 max-w-md">
      <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">← Voltar</Link>
      <div className="text-center mt-4">
        <div className="text-3xl">🤝</div>
        <h1 className="text-2xl font-extrabold mt-2">Entre no FiscalizAí Campinas</h1>
        <p className="text-sm text-muted-foreground mt-1">Para publicar denúncias, apoiar demandas e comentar.</p>
      </div>

      <Card className="p-6 rounded-2xl mt-6 border-border/60">
        {mode === "reset" ? (
          <form onSubmit={sendReset} className="space-y-4">
            <div>
              <Label>E-mail</Label>
              <Input className="rounded-xl mt-1.5" type="email" value={reset} onChange={(e) => setReset(e.target.value)} />
            </div>
            <Button type="submit" className="w-full rounded-full gradient-hero text-primary-foreground">Enviar link de recuperação</Button>
            <Button type="button" variant="ghost" className="w-full" onClick={() => setMode("auth")}>Cancelar</Button>
          </form>
        ) : (
          <>
            <Button variant="outline" className="w-full rounded-full mb-4" onClick={signInGoogle}>
              <svg className="mr-2 h-4 w-4" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.9 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 16 19 13 24 13c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.5-5.2l-6.2-5.2C29.2 35 26.7 36 24 36c-5.3 0-9.7-3.1-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.3 5.6l6.2 5.2C40 35.2 44 30.1 44 24c0-1.3-.1-2.3-.4-3.5z"/></svg>
              Continuar com Google
            </Button>
            <div className="relative my-2 text-center text-xs text-muted-foreground">
              <span className="bg-card px-2 relative z-10">ou com e-mail</span>
              <div className="absolute inset-x-0 top-1/2 h-px bg-border" />
            </div>
            <Tabs defaultValue="signin">
              <TabsList className="grid grid-cols-2 w-full rounded-full">
                <TabsTrigger value="signin" className="rounded-full">Entrar</TabsTrigger>
                <TabsTrigger value="signup" className="rounded-full">Criar conta</TabsTrigger>
              </TabsList>
              <TabsContent value="signin">
                <form onSubmit={signIn} className="space-y-3 mt-4">
                  <div><Label>E-mail</Label><Input className="rounded-xl mt-1.5" type="email" value={login.email} onChange={(e) => setLogin({ ...login, email: e.target.value })} /></div>
                  <div><Label>Senha</Label><Input className="rounded-xl mt-1.5" type="password" value={login.password} onChange={(e) => setLogin({ ...login, password: e.target.value })} /></div>
                  <button type="button" className="text-xs text-primary" onClick={() => setMode("reset")}>Esqueci minha senha</button>
                  <Button disabled={loading} className="w-full rounded-full gradient-hero text-primary-foreground">Entrar</Button>
                </form>
              </TabsContent>
              <TabsContent value="signup">
                <form onSubmit={signUp} className="space-y-3 mt-4">
                  <div><Label>Nome</Label><Input className="rounded-xl mt-1.5" value={signup.nome} onChange={(e) => setSignup({ ...signup, nome: e.target.value })} maxLength={80} /></div>
                  <div><Label>E-mail</Label><Input className="rounded-xl mt-1.5" type="email" value={signup.email} onChange={(e) => setSignup({ ...signup, email: e.target.value })} /></div>
                  <div><Label>Senha</Label><Input className="rounded-xl mt-1.5" type="password" value={signup.password} onChange={(e) => setSignup({ ...signup, password: e.target.value })} /></div>
                  <Button disabled={loading} className="w-full rounded-full gradient-hero text-primary-foreground">Criar conta</Button>
                </form>
              </TabsContent>
            </Tabs>
          </>
        )}
      </Card>
    </div>
  );
}
