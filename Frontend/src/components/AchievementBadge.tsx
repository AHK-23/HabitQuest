import { cn } from "@/lib/utils";
import { Lock } from "lucide-react";

interface AchievementBadgeProps {
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  rarity?: "common" | "rare" | "epic" | "legendary";
  className?: string;
}

const rarityStyles = {
  common: {
    bg: "bg-muted",
    border: "border-border",
  },
  rare: {
    bg: "bg-level/15",
    border: "border-level",
  },
  epic: {
    bg: "bg-xp/15",
    border: "border-xp",
  },
  legendary: {
    bg: "bg-gold/15",
    border: "border-gold",
  },
};

export function AchievementBadge({
  title,
  description,
  icon,
  unlocked,
  rarity = "common",
  className,
}: AchievementBadgeProps) {
  const styles = rarityStyles[rarity];

  return (
    <div
      className={cn(
        "relative p-4 rounded-xl border-2 transition-all duration-150",
        unlocked
          ? cn(styles.border, styles.bg, "hover:translate-x-[-2px] hover:translate-y-[-2px] hover:[box-shadow:var(--shadow-brutal)] [box-shadow:var(--shadow-brutal-sm)]")
          : "border-border bg-muted/30 opacity-50",
        className
      )}
    >
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "w-12 h-12 rounded-lg flex items-center justify-center text-2xl border-2 border-border",
            unlocked ? "bg-card" : "bg-muted"
          )}
        >
          {unlocked ? icon : <Lock className="w-5 h-5 text-muted-foreground" />}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className={cn("font-display font-bold truncate", !unlocked && "text-muted-foreground")}>
            {title}
          </h4>
          <p className="text-xs text-muted-foreground line-clamp-1">{description}</p>
        </div>
      </div>
      
      {unlocked && rarity !== "common" && (
        <div
          className={cn(
            "absolute -top-2 -right-2 px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider border-2 border-border",
            rarity === "rare" && "bg-level text-accent-foreground",
            rarity === "epic" && "bg-xp text-primary-foreground",
            rarity === "legendary" && "bg-gold text-foreground"
          )}
        >
          {rarity}
        </div>
      )}
    </div>
  );
}
