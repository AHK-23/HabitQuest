import { cn } from "@/lib/utils";

interface LevelBadgeProps {
  level: number;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function LevelBadge({ level, className, size = "md" }: LevelBadgeProps) {
  const sizeClasses = {
    sm: "w-8 h-8 text-xs",
    md: "w-12 h-12 text-sm",
    lg: "w-16 h-16 text-lg",
  };

  return (
    <div
      className={cn(
        "relative flex items-center justify-center rounded-xl font-display font-bold border-2 border-border bg-accent text-accent-foreground",
        sizeClasses[size],
        className
      )}
      style={{
        boxShadow: "var(--shadow-brutal-sm)",
      }}
    >
      <span>{level}</span>
      <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-gold border border-border animate-pulse" />
    </div>
  );
}
