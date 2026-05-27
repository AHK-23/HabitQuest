import { Flame } from "lucide-react";
import { cn } from "@/lib/utils";

interface StreakCounterProps {
  streak: number;
  className?: string;
}

export function StreakCounter({ streak, className }: StreakCounterProps) {
  const isActive = streak > 0;

  return (
    <div
      className={cn(
        "flex items-center gap-2 px-4 py-2 rounded-lg font-display font-bold border-2 border-border",
        isActive && "bg-streak text-foreground [box-shadow:var(--shadow-brutal-sm)]",
        !isActive && "bg-muted text-muted-foreground",
        className
      )}
    >
      <Flame
        className={cn(
          "w-5 h-5",
          isActive && "animate-flame"
        )}
      />
      <span>{streak} day{streak !== 1 ? "s" : ""}</span>
    </div>
  );
}
