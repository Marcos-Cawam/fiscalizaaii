import { Slider } from "@/components/ui/slider";

export type SatisfactionLevel = {
  emoji: string;
  label: string;
  color: string; // tailwind text color
  bg: string; // tailwind bg color
  track: string; // hex for gradient stop
};

export function getSatisfactionLevel(score: number): SatisfactionLevel {
  if (score <= 20) return { emoji: "😡", label: "Muito insatisfeito", color: "text-red-600", bg: "bg-red-50", track: "#dc2626" };
  if (score <= 40) return { emoji: "😞", label: "Insatisfeito", color: "text-orange-600", bg: "bg-orange-50", track: "#ea580c" };
  if (score <= 60) return { emoji: "😐", label: "Neutro", color: "text-yellow-600", bg: "bg-yellow-50", track: "#ca8a04" };
  if (score <= 80) return { emoji: "🙂", label: "Satisfeito", color: "text-lime-600", bg: "bg-lime-50", track: "#65a30d" };
  return { emoji: "😁", label: "Muito satisfeito", color: "text-green-600", bg: "bg-green-50", track: "#16a34a" };
}

interface Props {
  value: number;
  onChange: (v: number) => void;
}

export default function SatisfactionSlider({ value, onChange }: Props) {
  const level = getSatisfactionLevel(value);
  const gradient = `linear-gradient(90deg, #dc2626 0%, #ea580c 25%, #ca8a04 50%, #65a30d 75%, #16a34a 100%)`;

  return (
    <div className="rounded-2xl border border-border/60 bg-card p-5">
      <div className="mb-1">
        <h3 className="text-base font-semibold text-foreground">Como você avalia esta situação?</h3>
        <p className="text-sm text-muted-foreground mt-0.5">
          Arraste o indicador para representar como você se sente em relação a este problema.
        </p>
      </div>

      <div className="flex flex-col items-center py-4">
        <div
          key={level.label}
          className="text-6xl md:text-7xl transition-transform duration-300 animate-scale-in select-none"
          aria-hidden
        >
          {level.emoji}
        </div>
        <div className={`mt-2 text-lg font-semibold transition-colors duration-300 ${level.color}`}>
          {level.label}
        </div>
      </div>

      <div className="relative px-1">
        <div
          className="absolute left-1 right-1 top-1/2 -translate-y-1/2 h-2 rounded-full opacity-90 pointer-events-none"
          style={{ background: gradient }}
        />
        <Slider
          value={[value]}
          min={0}
          max={100}
          step={1}
          onValueChange={(v) => onChange(v[0])}
          className="relative z-10 [&_[data-orientation=horizontal]]:bg-transparent [&_.bg-primary]:bg-transparent"
        />
      </div>

      <div className="flex justify-between text-[11px] text-muted-foreground mt-2 px-1">
        <span>0</span><span>25</span><span>50</span><span>75</span><span>100</span>
      </div>
    </div>
  );
}
