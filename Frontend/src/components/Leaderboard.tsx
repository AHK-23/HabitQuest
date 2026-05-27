import { cn } from "@/lib/utils";
import { Crown, Medal, Trophy } from "lucide-react";

interface LeaderboardEntry {
  rank: number;
  name: string;
  avatar: string;
  xp: number;
  level: number;
}

interface LeaderboardProps {
  entries: LeaderboardEntry[];
  currentUserId?: string;
  className?: string;
}

const rankIcons = {
  1: { icon: Crown, color: "text-gold" },
  2: { icon: Medal, color: "text-muted-foreground" },
  3: { icon: Trophy, color: "text-streak" },
};

export function Leaderboard({ entries, className }: LeaderboardProps) {
  return (
    <div className={cn("glass-card p-6", className)}>
      <h3 className="font-display font-bold text-lg mb-4">Leaderboard</h3>
      
      <div className="space-y-3">
        {entries.map((entry) => {
          const rankConfig = rankIcons[entry.rank as keyof typeof rankIcons];
          
          return (
            <div
              key={entry.rank}
              className={cn(
                "flex items-center gap-3 p-3 rounded-lg border-2 border-border transition-all duration-150",
                entry.rank <= 3 ? "bg-secondary [box-shadow:var(--shadow-brutal-sm)]" : "bg-card hover:bg-muted"
              )}
            >
              {/* Rank */}
              <div className="w-8 flex justify-center">
                {rankConfig ? (
                  <rankConfig.icon className={cn("w-5 h-5", rankConfig.color)} />
                ) : (
                  <span className="text-sm font-bold text-muted-foreground">
                    {entry.rank}
                  </span>
                )}
              </div>

              {/* Avatar */}
              <div className="w-10 h-10 rounded-lg bg-secondary border-2 border-border flex items-center justify-center text-lg">
                {entry.avatar}
              </div>

              {/* Name and Level */}
              <div className="flex-1 min-w-0">
                <p className="font-bold truncate">{entry.name}</p>
                <p className="text-xs text-muted-foreground font-medium">Level {entry.level}</p>
              </div>

              {/* XP */}
              <div className="text-right">
                <p className="font-display font-bold text-xp">
                  {entry.xp.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground font-medium">XP</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
