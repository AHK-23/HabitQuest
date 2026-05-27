import { cn } from "@/lib/utils";

interface XPProgressBarProps {
  currentXP: number;
  maxXP: number;
  className?: string;
}

export function XPProgressBar({ currentXP, maxXP, className }: XPProgressBarProps) {
  const percentage = Math.min((currentXP / maxXP) * 100, 100);

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground font-medium">Experience</span>
        <span className="font-bold text-xp">
          {currentXP.toLocaleString()} / {maxXP.toLocaleString()} XP
        </span>
      </div>
      <div className="progress-bar">
        <div
          className="progress-fill"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
