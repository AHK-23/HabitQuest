import { Check, Flame, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface HabitCardProps {
  id: string;
  title: string;
  description?: string;
  icon: string;
  streak: number;
  xpReward: number;
  completed: boolean;
  onToggle: (id: string) => void;
}

export function HabitCard({
  id,
  title,
  description,
  icon,
  streak,
  xpReward,
  completed,
  onToggle,
}: HabitCardProps) {
  const [isAnimating, setIsAnimating] = useState(false);

  const handleClick = () => {
    if (!completed) {
      setIsAnimating(true);
      setTimeout(() => setIsAnimating(false), 600);
    }
    onToggle(id);
  };

  return (
    <div
      className={cn(
        "glass-card p-5 cursor-pointer transition-all duration-150 group",
        completed && "ring-2 ring-success bg-success/10"
      )}
      onClick={handleClick}
    >
      <div className="flex items-start gap-4">
        {/* Icon and Checkbox */}
        <div className="relative">
          <div
            className={cn(
              "w-14 h-14 rounded-xl flex items-center justify-center text-2xl border-2 border-border transition-all duration-150",
              completed ? "bg-success/20" : "bg-secondary"
            )}
          >
            {icon}
          </div>
          <div
            className={cn(
              "absolute -bottom-1 -right-1 w-6 h-6 rounded-lg flex items-center justify-center border-2 border-border transition-all duration-150",
              completed ? "bg-success" : "bg-card group-hover:bg-muted",
              isAnimating && "animate-scale-in"
            )}
          >
            <Check
              className={cn(
                "w-4 h-4 transition-all duration-200",
                completed ? "text-primary-foreground" : "text-muted-foreground"
              )}
            />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h3
            className={cn(
              "font-display font-bold text-lg truncate transition-colors",
              completed && "text-success"
            )}
          >
            {title}
          </h3>
          {description && (
            <p className="text-sm text-muted-foreground mt-0.5 line-clamp-1">
              {description}
            </p>
          )}

          {/* Stats */}
          <div className="flex items-center gap-4 mt-3">
            {streak > 0 && (
              <div className="flex items-center gap-1.5 text-streak">
                <Flame className="w-4 h-4 animate-flame" />
                <span className="text-sm font-bold">{streak} days</span>
              </div>
            )}
            <div className="flex items-center gap-1.5 text-xp">
              <Star className="w-4 h-4" />
              <span className="text-sm font-bold">+{xpReward} XP</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
