import * as React from "react";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface StatsCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  variant?: "default" | "streak" | "xp" | "success";
}

const variantStyles = {
  default: {
    iconBg: "bg-primary/20",
    iconColor: "text-primary",
    valueColor: "text-foreground",
  },
  streak: {
    iconBg: "bg-streak/20",
    iconColor: "text-streak",
    valueColor: "text-streak",
  },
  xp: {
    iconBg: "bg-xp/20",
    iconColor: "text-xp",
    valueColor: "text-xp",
  },
  success: {
    iconBg: "bg-success/20",
    iconColor: "text-success",
    valueColor: "text-success",
  },
};

export function StatsCard({
  title,
  value,
  subtitle,
  icon: Icon,
  variant = "default",
  className,
  ...props
}: StatsCardProps) {
  const styles = variantStyles[variant];

  return (
    <div className={cn("glass-card p-5", className)} {...props}>
      <div className="flex items-start gap-4">
        <div className={cn("p-3 rounded-xl border-2 border-border", styles.iconBg)}>
          <Icon className={cn("w-6 h-6", styles.iconColor)} />
        </div>
        <div className="flex-1">
          <p className="text-sm text-muted-foreground font-medium">{title}</p>
          <p className={cn("text-2xl font-display font-bold mt-1", styles.valueColor)}>
            {value}
          </p>
          {subtitle && (
            <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
          )}
        </div>
      </div>
    </div>
  );
}
