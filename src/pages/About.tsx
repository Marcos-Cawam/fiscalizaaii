import { Card } from "@/components/ui/card";

export default function About() {
  return (
    <div className="container py-12 max-w-3xl">
      <div className="text-xs uppercase tracking-wider font-semibold text-primary">ℹ️ Sobre</div>
      <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">O que é o FiscalizAí Campinas</h1>

      <p className="mt-6 text-lg text-foreground/90 leading-relaxed">
        O <b>FiscalizAí Campinas</b> é uma plataforma de inteligência urbana cidadã criada para acompanhar problemas urbanos,
        demandas territoriais e indicadores da cidade. Aqui, moradores podem registrar problemas, apoiar demandas recorrentes
        e visualizar os principais desafios urbanos de Campinas.
      </p>

      <div className="grid sm:grid-cols-3 gap-4 mt-10">
        <Card className="p-5 rounded-2xl border-destructive/30 bg-destructive/5">
          <div className="text-2xl">❌</div>
          <div className="font-bold mt-2">Não somos um portal institucional.</div>
        </Card>
        <Card className="p-5 rounded-2xl border-destructive/30 bg-destructive/5">
          <div className="text-2xl">❌</div>
          <div className="font-bold mt-2">Não somos uma rede social política.</div>
        </Card>
        <Card className="p-5 rounded-2xl border-success/30 bg-success-soft">
          <div className="text-2xl">✅</div>
          <div className="font-bold mt-2">Somos um observatório cidadão de inteligência urbana.</div>
        </Card>
      </div>

      <Card className="p-8 rounded-3xl mt-10 gradient-hero text-primary-foreground">
        <div className="text-sm opacity-90">Nosso slogan</div>
        <div className="text-3xl font-extrabold mt-1">Mapeando problemas. Conectando soluções.</div>
        <p className="mt-3 opacity-90">Acreditamos que a cidade melhora quando os próprios moradores enxergam, relatam e se conectam em torno do que precisa mudar.</p>
      </Card>
    </div>
  );
}
