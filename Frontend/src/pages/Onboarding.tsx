import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, ChevronRight, Flame, Heart, BookOpen, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface HabitOption {
  id: string;
  title: string;
  icon: string;
  category: "health" | "educational" | "personal";
  defaultFrequency: number;
}

const HABIT_OPTIONS: HabitOption[] = [
  { id: "exercise", title: "Exercise", icon: "💪", category: "health", defaultFrequency: 3 },
  { id: "drink-water", title: "Drink 8 Glasses of Water", icon: "💧", category: "health", defaultFrequency: 7 },
  { id: "healthy-eating", title: "Eat Healthy Meals", icon: "🥗", category: "health", defaultFrequency: 7 },
  { id: "sleep-early", title: "Sleep Before 11 PM", icon: "😴", category: "health", defaultFrequency: 5 },
  { id: "meditation", title: "Meditation", icon: "🧘", category: "health", defaultFrequency: 5 },
  { id: "stretching", title: "Morning Stretching", icon: "🤸", category: "health", defaultFrequency: 5 },
  { id: "read", title: "Read 30 Pages", icon: "📚", category: "educational", defaultFrequency: 5 },
  { id: "coding", title: "Practice Coding", icon: "💻", category: "educational", defaultFrequency: 5 },
  { id: "language", title: "Learn a Language", icon: "🌍", category: "educational", defaultFrequency: 3 },
  { id: "online-course", title: "Online Course Lesson", icon: "🎓", category: "educational", defaultFrequency: 3 },
  { id: "writing", title: "Write / Journal", icon: "✍️", category: "educational", defaultFrequency: 3 },
  { id: "gratitude", title: "Gratitude Journal", icon: "🙏", category: "personal", defaultFrequency: 7 },
  { id: "no-phone", title: "1 Hour No Phone", icon: "📵", category: "personal", defaultFrequency: 7 },
  { id: "budget", title: "Track Spending", icon: "💰", category: "personal", defaultFrequency: 1 },
  { id: "socialize", title: "Connect with Someone", icon: "🤝", category: "personal", defaultFrequency: 3 },
  { id: "declutter", title: "Declutter / Organize", icon: "🧹", category: "personal", defaultFrequency: 2 },
  { id: "hobby", title: "Practice a Hobby", icon: "🎨", category: "personal", defaultFrequency: 3 },
];

const CATEGORY_INFO = {
  health: { label: "Health", icon: Heart, color: "hsl(var(--success))" },
  educational: { label: "Educational", icon: BookOpen, color: "hsl(var(--accent))" },
  personal: { label: "Personal Development", icon: Sparkles, color: "hsl(var(--xp))" },
};

const DURATION_OPTIONS = [
  { value: "1", label: "1 Month" },
  { value: "2", label: "2 Months" },
  { value: "3", label: "3 Months" },
  { value: "6", label: "6 Months" },
  { value: "9", label: "9 Months" },
  { value: "12", label: "12 Months (Max)" },
];

interface SelectedHabit {
  id: string;
  frequency: number;
  duration: string;
}

export default function Onboarding() {
  const navigate = useNavigate();
  const [selectedHabits, setSelectedHabits] = useState<Map<string, SelectedHabit>>(new Map());

  const toggleHabit = (habit: HabitOption) => {
    setSelectedHabits((prev) => {
      const next = new Map(prev);
      if (next.has(habit.id)) {
        next.delete(habit.id);
      } else {
        next.set(habit.id, { id: habit.id, frequency: habit.defaultFrequency, duration: "3" });
      }
      return next;
    });
  };

  const updateFrequency = (id: string, frequency: number) => {
    setSelectedHabits((prev) => {
      const next = new Map(prev);
      const existing = next.get(id);
      if (existing) next.set(id, { ...existing, frequency });
      return next;
    });
  };

  const updateDuration = (id: string, duration: string) => {
    setSelectedHabits((prev) => {
      const next = new Map(prev);
      const existing = next.get(id);
      if (existing) next.set(id, { ...existing, duration });
      return next;
    });
  };

  const handleContinue = () => {
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background relative">
      <div className="relative max-w-3xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-xl border-2 border-border bg-primary flex items-center justify-center [box-shadow:var(--shadow-brutal-sm)]">
              <Flame className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="font-display text-2xl font-bold text-primary">Habit Quest</span>
          </div>
          <h1 className="font-display text-3xl font-bold mb-2">Choose Your Habits</h1>
          <p className="text-muted-foreground font-medium">
            Select the habits you want to track. Set how many times per week and for how long (up to 1 year).
          </p>
        </div>

        {/* Categories */}
        {(["health", "educational", "personal"] as const).map((category) => {
          const info = CATEGORY_INFO[category];
          const Icon = info.icon;
          const habits = HABIT_OPTIONS.filter((h) => h.category === category);

          return (
            <section key={category} className="mb-8 animate-fade-in">
              <div className="flex items-center gap-2 mb-4">
                <Icon className="w-5 h-5" style={{ color: info.color }} />
                <h2 className="font-display text-xl font-bold">{info.label}</h2>
              </div>

              <div className="grid gap-3">
                {habits.map((habit) => {
                  const isSelected = selectedHabits.has(habit.id);
                  const config = selectedHabits.get(habit.id);

                  return (
                    <div
                      key={habit.id}
                      className={`glass-card p-4 transition-all cursor-pointer ${
                        isSelected ? "ring-2 ring-primary" : ""
                      }`}
                    >
                      <div className="flex items-center gap-3" onClick={() => toggleHabit(habit)}>
                        <div
                          className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl border-2 border-border transition-all ${
                            isSelected ? "bg-primary/20 scale-110" : "bg-secondary"
                          }`}
                        >
                          {habit.icon}
                        </div>
                        <span className="font-bold flex-1">{habit.title}</span>
                        <div
                          className={`w-6 h-6 rounded-lg border-2 border-border flex items-center justify-center transition-all ${
                            isSelected ? "bg-primary" : "bg-card"
                          }`}
                        >
                          {isSelected && <Check className="w-4 h-4 text-primary-foreground" />}
                        </div>
                      </div>

                      {isSelected && config && (
                        <div className="mt-3 pt-3 border-t-2 border-border flex flex-wrap items-center gap-4 animate-fade-in">
                          <div className="flex items-center gap-2">
                            <Label className="text-xs text-muted-foreground whitespace-nowrap font-bold">Times / week</Label>
                            <div className="flex items-center gap-1">
                              <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                className="h-7 w-7 text-xs"
                                onClick={(e) => { e.stopPropagation(); updateFrequency(habit.id, Math.max(1, config.frequency - 1)); }}
                              >
                                -
                              </Button>
                              <span className="w-6 text-center text-sm font-bold">{config.frequency}</span>
                              <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                className="h-7 w-7 text-xs"
                                onClick={(e) => { e.stopPropagation(); updateFrequency(habit.id, Math.min(7, config.frequency + 1)); }}
                              >
                                +
                              </Button>
                            </div>
                          </div>

                          <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                            <Label className="text-xs text-muted-foreground whitespace-nowrap font-bold">Duration</Label>
                            <Select value={config.duration} onValueChange={(v) => updateDuration(habit.id, v)}>
                              <SelectTrigger className="h-7 w-[130px] text-xs">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {DURATION_OPTIONS.map((opt) => (
                                  <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}

        {/* Footer */}
        <div className="sticky bottom-0 py-4 bg-background border-t-2 border-border">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground font-bold">
              {selectedHabits.size} habit{selectedHabits.size !== 1 ? "s" : ""} selected
            </p>
            <Button
              variant="gradient"
              size="lg"
              onClick={handleContinue}
              disabled={selectedHabits.size === 0}
              className="gap-2"
            >
              Start Your Quest <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
