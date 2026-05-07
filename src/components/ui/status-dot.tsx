import { cn } from "@/lib/utils/cn";

type Tone = "leaf" | "gold" | "danger" | "info" | "stone";

const toneClass: Record<Tone, string> = {
  leaf: "bg-leaf",
  gold: "bg-gold",
  danger: "bg-danger",
  info: "bg-info",
  stone: "bg-stone",
};

export function StatusDot({
  tone = "leaf",
  pulse = false,
  className,
}: {
  tone?: Tone;
  pulse?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative inline-flex h-2.5 w-2.5 items-center justify-center",
        className
      )}
    >
      <span
        className={cn(
          "absolute inset-0 rounded-full",
          toneClass[tone],
          pulse && "animate-[pulseDot_1.5s_ease-in-out_infinite]"
        )}
      />
    </span>
  );
}
