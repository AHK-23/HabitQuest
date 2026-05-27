import { useEffect, useState } from "react";
import {
  Activity,
  Award,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Flame,
  Lightbulb,
  RefreshCcw,
  Sparkles,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Header } from "@/components/Header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { getAnalytics, type AnalyticsResponse } from "@/api/analyticsApi";
import type { AuthUser } from "@/types";

function getStoredUser(): AuthUser | null {
  const storedUser = localStorage.getItem("habitquest_user");

  if (!storedUser) return null;

  try {
    return JSON.parse(storedUser) as AuthUser;
  } catch {
    return null;
  }
}

function formatPercent(value: number) {
  return `${Number(value || 0).toFixed(1)}%`;
}

function getCompletionMessage(rate: number) {
  if (rate >= 85) return "Excellent consistency";
  if (rate >= 60) return "Good progress";
  if (rate > 0) return "Needs improvement";
  return "No progress yet";
}

function getStreakStatusClass(status: string) {
  if (status === "active") return "bg-success text-white";
  if (status === "restored") return "bg-primary text-primary-foreground";
  if (status === "broken") return "bg-destructive text-white";

  return "bg-secondary text-secondary-foreground";
}

export default function Analytics() {
  const authUser = getStoredUser();

  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  async function loadAnalytics() {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await getAnalytics();
      setAnalytics(data);
    } catch (error: any) {
      console.error("Failed to load analytics:", error);

      setErrorMessage(
        error?.response?.data?.message || "Failed to load analytics data."
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadAnalytics();
  }, []);

  const summary = analytics?.summary;
  const insights = analytics?.insights;
  const monthly = analytics?.monthly_summary;

  const level = summary?.current_level || authUser?.profile?.current_level || 1;
  const streak = summary?.current_streak || 0;

  const categoryChartData =
    analytics?.category_performance?.filter((item) => item.scheduled > 0) || [];

  return (
    <div className="min-h-screen bg-background">
      <Header userName={authUser?.name || "Player"} level={level} streak={streak} />

      <main className="container px-4 py-8">
        <section className="mb-8 animate-fade-in">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl md:text-4xl font-bold flex items-center gap-2">
                <BarChart3 className="w-8 h-8 text-primary" />
                Analytics & Feedback
              </h1>

              <p className="text-muted-foreground mt-2 font-medium">
                Review your habit consistency, XP growth, streak health, and
                personalized feedback.
              </p>

              {isLoading && (
                <p className="text-sm text-muted-foreground mt-2 font-bold">
                  Loading analytics...
                </p>
              )}
            </div>

            <Button type="button" variant="outline" onClick={loadAnalytics}>
              <RefreshCcw className="w-4 h-4 mr-1" />
              Refresh
            </Button>
          </div>
        </section>

        {errorMessage && (
          <Card className="mb-6 border-2 border-destructive bg-destructive/10">
            <CardContent className="p-4">
              <p className="font-bold text-destructive">{errorMessage}</p>
            </CardContent>
          </Card>
        )}

        {analytics && summary && (
          <>
            <section className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
              <SummaryCard
                label="Completion Rate"
                value={formatPercent(summary.completion_rate)}
                description={`${summary.completed_habits}/${summary.scheduled_habits} habits completed`}
                icon={CheckCircle2}
              />

              <SummaryCard
                label="Current Streak"
                value={`${summary.current_streak} days`}
                description={`Longest: ${summary.longest_streak} days`}
                icon={Flame}
              />

              <SummaryCard
                label="XP This Week"
                value={summary.xp_this_week.toLocaleString()}
                description={`Total XP: ${summary.total_xp.toLocaleString()}`}
                icon={Zap}
              />

              <SummaryCard
                label="Challenges Completed"
                value={summary.challenges_completed.toLocaleString()}
                description="Community challenge progress"
                icon={Trophy}
              />
            </section>

            <section className="grid xl:grid-cols-2 gap-6 mb-8">
              <Card className="border-2 border-border [box-shadow:var(--shadow-brutal-sm)]">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CalendarDays className="w-5 h-5" />
                    Weekly Habit Completion
                  </CardTitle>
                </CardHeader>

                <CardContent>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics.weekly_completion}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="day" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Bar dataKey="scheduled" name="Scheduled" />
                        <Bar dataKey="completed" name="Completed" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-2 border-border [box-shadow:var(--shadow-brutal-sm)]">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5" />
                    XP Growth
                  </CardTitle>
                </CardHeader>

                <CardContent>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={analytics.xp_growth}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="day" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Line
                          type="monotone"
                          dataKey="xp"
                          name="XP"
                          strokeWidth={3}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </section>

            <section className="grid xl:grid-cols-3 gap-6 mb-8">
              <Card className="xl:col-span-1 border-2 border-border [box-shadow:var(--shadow-brutal-sm)]">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="w-5 h-5" />
                    Category Performance
                  </CardTitle>
                </CardHeader>

                <CardContent>
                  {categoryChartData.length === 0 ? (
                    <p className="text-sm text-muted-foreground font-medium">
                      No category data for this week yet.
                    </p>
                  ) : (
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={categoryChartData}
                            dataKey="completed"
                            nameKey="category"
                            outerRadius={95}
                            label={(entry) =>
                              `${entry.category}: ${entry.completion_rate}%`
                            }
                          >
                            {categoryChartData.map((entry) => (
                              <Cell key={entry.category_id} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                  <div className="mt-4 space-y-2">
                    {analytics.category_performance.map((category) => (
                      <div
                        key={category.category_id}
                        className="rounded-xl border-2 border-border bg-secondary p-3"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <p className="font-bold">{category.category}</p>
                          <Badge variant="outline">
                            {formatPercent(category.completion_rate)}
                          </Badge>
                        </div>

                        <p className="text-xs text-muted-foreground font-medium mt-1">
                          {category.completed}/{category.scheduled} completed
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="xl:col-span-2 border-2 border-border [box-shadow:var(--shadow-brutal-sm)]">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lightbulb className="w-5 h-5" />
                    Insight Cards
                  </CardTitle>
                </CardHeader>

                <CardContent className="grid md:grid-cols-2 gap-4">
                  <InsightCard
                    title="Best Habit"
                    icon={Award}
                    value={insights?.best_habit?.name || "Not enough data"}
                    description={
                      insights?.best_habit
                        ? `${formatPercent(
                            insights.best_habit.completion_rate
                          )} completion rate this week`
                        : "Complete more scheduled habits to generate this insight."
                    }
                  />

                  <InsightCard
                    title="Weakest Habit"
                    icon={Target}
                    value={insights?.weakest_habit?.name || "Not enough data"}
                    description={
                      insights?.weakest_habit
                        ? `${formatPercent(
                            insights.weakest_habit.completion_rate
                          )} completion rate this week`
                        : "Complete or miss scheduled habits to generate this insight."
                    }
                  />

                  <div className="md:col-span-2 rounded-xl border-2 border-border bg-secondary p-4">
                    <p className="font-bold flex items-center gap-2 mb-3">
                      <Flame className="w-5 h-5 text-primary" />
                      Streak Health
                    </p>

                    {insights?.streak_health.length === 0 && (
                      <p className="text-sm text-muted-foreground font-medium">
                        No streak data available yet.
                      </p>
                    )}

                    <div className="grid md:grid-cols-2 gap-3">
                      {insights?.streak_health.map((streakItem) => (
                        <div
                          key={streakItem.id}
                          className="rounded-lg border-2 border-border bg-card p-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-bold">{streakItem.label}</p>
                            <Badge
                              className={getStreakStatusClass(
                                streakItem.streak_status
                              )}
                            >
                              {streakItem.streak_status}
                            </Badge>
                          </div>

                          <p className="text-sm text-muted-foreground font-medium mt-1">
                            Current: {streakItem.current_streak} days • Longest:{" "}
                            {streakItem.longest_streak} days
                          </p>

                          {streakItem.can_restore && (
                            <p className="text-xs font-bold text-warning-foreground mt-1">
                              Restore available
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>

            <section className="grid xl:grid-cols-3 gap-6 mb-8">
              <Card className="xl:col-span-2 border-2 border-border [box-shadow:var(--shadow-brutal-sm)]">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lightbulb className="w-5 h-5" />
                    Smart Feedback
                  </CardTitle>
                </CardHeader>

                <CardContent className="space-y-3">
                  {insights?.smart_feedback.length === 0 && (
                    <p className="text-muted-foreground font-medium">
                      No feedback available yet.
                    </p>
                  )}

                  {insights?.smart_feedback.map((feedback, index) => (
                    <div
                      key={`${feedback}-${index}`}
                      className="rounded-xl border-2 border-border bg-secondary p-4"
                    >
                      <p className="font-medium">{feedback}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="border-2 border-border [box-shadow:var(--shadow-brutal-sm)]">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CalendarDays className="w-5 h-5" />
                    Monthly Summary
                  </CardTitle>
                </CardHeader>

                <CardContent className="space-y-3">
                  <p className="font-display text-xl font-bold">
                    {monthly?.month}
                  </p>

                  <MonthlyStat
                    label="Completed Habits"
                    value={monthly?.completed_habits || 0}
                  />

                  <MonthlyStat
                    label="XP Earned"
                    value={monthly?.xp_earned || 0}
                  />

                  <MonthlyStat
                    label="Levels Gained"
                    value={monthly?.levels_gained || 0}
                  />

                  <MonthlyStat
                    label="Badges Earned"
                    value={monthly?.badges_earned || 0}
                  />
                </CardContent>
              </Card>
            </section>

            <Card className="border-2 border-primary bg-primary/10 [box-shadow:var(--shadow-brutal-sm)]">
              <CardContent className="p-4">
                <p className="font-bold">
                  Weekly Status: {getCompletionMessage(summary.completion_rate)}
                </p>

                <p className="text-sm text-muted-foreground font-medium mt-1">
                  Analytics are generated from your latest habit schedule,
                  completion, XP, challenge, streak, and badge data.
                </p>
              </CardContent>
            </Card>
          </>
        )}
      </main>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  description,
  icon: Icon,
}: {
  label: string;
  value: string;
  description: string;
  icon: React.ElementType;
}) {
  return (
    <Card className="border-2 border-border [box-shadow:var(--shadow-brutal-sm)]">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-muted-foreground font-black uppercase">
              {label}
            </p>
            <p className="font-display text-2xl font-black mt-1">{value}</p>
            <p className="text-xs text-muted-foreground font-medium mt-1">
              {description}
            </p>
          </div>

          <div className="rounded-xl border-2 border-border bg-primary/10 p-2">
            <Icon className="w-5 h-5 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function InsightCard({
  title,
  value,
  description,
  icon: Icon,
}: {
  title: string;
  value: string;
  description: string;
  icon: React.ElementType;
}) {
  return (
    <div className="rounded-xl border-2 border-border bg-secondary p-4">
      <div className="flex items-center gap-2 mb-2">
        <Icon className="w-5 h-5 text-primary" />
        <p className="font-bold">{title}</p>
      </div>

      <p className="font-display text-xl font-bold">{value}</p>
      <p className="text-sm text-muted-foreground font-medium mt-1">
        {description}
      </p>
    </div>
  );
}

function MonthlyStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border-2 border-border bg-secondary p-3">
      <p className="text-xs text-muted-foreground font-black uppercase">
        {label}
      </p>

      <p className="font-display text-2xl font-bold mt-1">
        {value.toLocaleString()}
      </p>
    </div>
  );
}