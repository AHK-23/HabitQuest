import { cn } from "@/lib/utils";

interface DayData {
  day: string;
  completed: number;
  total: number;
}

interface WeeklyChartProps {
  data: DayData[];
  className?: string;
}

export function WeeklyChart({ data, className }: WeeklyChartProps) {
  const maxTotal = Math.max(...data.map((d) => d.total), 1);

  return (
    <div className={cn("glass-card p-6", className)}>
      <h3 className="font-display font-bold text-lg mb-6">Weekly Progress</h3>
      
      <div className="flex items-end justify-between gap-2 h-40">
        {data.map((day, index) => {
          const completionRate = day.total > 0 ? day.completed / day.total : 0;
          const height = (day.total / maxTotal) * 100;
          const isToday = index === data.length - 1;

          return (
            <div
              key={day.day}
              className="flex-1 flex flex-col items-center gap-2"
            >
              <div
                className="w-full relative rounded-lg overflow-hidden bg-muted border-2 border-border"
                style={{ height: `${height}%`, minHeight: "20px" }}
              >
                <div
                  className={cn(
                    "absolute bottom-0 w-full transition-all duration-500",
                    isToday ? "bg-accent" : "bg-primary"
                  )}
                  style={{ height: `${completionRate * 100}%` }}
                />
              </div>
              <span
                className={cn(
                  "text-xs font-bold",
                  isToday ? "text-accent" : "text-muted-foreground"
                )}
              >
                {day.day}
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-center gap-6 mt-6 pt-4 border-t-2 border-border">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-sm bg-primary border border-border" />
          <span className="text-xs text-muted-foreground font-medium">Completed</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-sm bg-muted border border-border" />
          <span className="text-xs text-muted-foreground font-medium">Pending</span>
        </div>
      </div>
    </div>
  );
}
