import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  BookOpen,
  Brain,
  Camera,
  Code2,
  Droplets,
  Dumbbell,
  Footprints,
  GraduationCap,
  Guitar,
  HeartPulse,
  Languages,
  MonitorPlay,
  Moon,
  Music,
  Paintbrush,
  Palette,
  PenTool,
  Plus,
  Sparkles,
  Target,
  Video,
} from "lucide-react";

import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Label } from "./ui/label";
import { Slider } from "./ui/slider";
import { Input } from "./ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Badge } from "./ui/badge";

import {
  createHabitPlan,
  getHabitCategories,
  getHabitsByCategory,
  type Habit,
  type HabitCategory,
  type UserHabitPlan,
  type WeekDay,
} from "@/api/habitApi";

interface AddHabitDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onHabitPlanCreated: (plan: UserHabitPlan) => void;
  visibleWeekHabitCounts?: Partial<Record<WeekDay, number>>;
}

const WEEK_DAYS: { label: string; short: string; value: WeekDay }[] = [
  { label: "Sunday", short: "Sun", value: "sunday" },
  { label: "Monday", short: "Mon", value: "monday" },
  { label: "Tuesday", short: "Tue", value: "tuesday" },
  { label: "Wednesday", short: "Wed", value: "wednesday" },
  { label: "Thursday", short: "Thu", value: "thursday" },
  { label: "Friday", short: "Fri", value: "friday" },
  { label: "Saturday", short: "Sat", value: "saturday" },
];

const PLAN_MONTH_OPTIONS = Array.from({ length: 36 }, (_, index) => index + 1);

const ICON_OPTIONS = [
  { name: "HeartPulse", label: "Health", Icon: HeartPulse },
  { name: "Dumbbell", label: "Gym", Icon: Dumbbell },
  { name: "Footprints", label: "Walking", Icon: Footprints },
  { name: "Activity", label: "Running", Icon: Activity },
  { name: "Brain", label: "Meditation", Icon: Brain },
  { name: "Droplets", label: "Water", Icon: Droplets },
  { name: "Moon", label: "Sleep", Icon: Moon },
  { name: "BookOpen", label: "Reading", Icon: BookOpen },
  { name: "Code2", label: "Coding", Icon: Code2 },
  { name: "Languages", label: "Language", Icon: Languages },
  { name: "GraduationCap", label: "Study", Icon: GraduationCap },
  { name: "MonitorPlay", label: "Tutorial", Icon: MonitorPlay },
  { name: "Palette", label: "Creative", Icon: Palette },
  { name: "Paintbrush", label: "Drawing", Icon: Paintbrush },
  { name: "Guitar", label: "Guitar", Icon: Guitar },
  { name: "Music", label: "Music", Icon: Music },
  { name: "Camera", label: "Photo", Icon: Camera },
  { name: "Video", label: "Video", Icon: Video },
  { name: "PenTool", label: "Writing", Icon: PenTool },
  { name: "Sparkles", label: "Special", Icon: Sparkles },
  { name: "Target", label: "General", Icon: Target },
];

function getIconComponent(iconName?: string | null) {
  return ICON_OPTIONS.find((item) => item.name === iconName)?.Icon || Target;
}

function getDefaultIconForCategory(category?: HabitCategory | null) {
  const name = category?.name?.toLowerCase();

  if (name === "health") return "HeartPulse";
  if (name === "education") return "BookOpen";
  if (name === "creative") return "Palette";

  return "Target";
}

export function AddHabitDialog({
  open,
  onOpenChange,
  onHabitPlanCreated,
  visibleWeekHabitCounts = {},
}: AddHabitDialogProps) {
  const [categories, setCategories] = useState<HabitCategory[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);

  const [categoryId, setCategoryId] = useState("");
  const [habitId, setHabitId] = useState("");
  const [isCustomHabit, setIsCustomHabit] = useState(false);
  const [customHabitName, setCustomHabitName] = useState("");
  const [selectedIcon, setSelectedIcon] = useState("Target");
  const [selectedDays, setSelectedDays] = useState<WeekDay[]>([]);
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [planMonths, setPlanMonths] = useState("1");

  const [isLoadingCategories, setIsLoadingCategories] = useState(false);
  const [isLoadingHabits, setIsLoadingHabits] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedCategory = useMemo(
    () => categories.find((category) => category.id.toString() === categoryId),
    [categoryId, categories]
  );

  const selectedHabit = useMemo(
    () => habits.find((habit) => habit.id.toString() === habitId),
    [habitId, habits]
  );

  const selectedIconOption = ICON_OPTIONS.find(
    (option) => option.name === selectedIcon
  );

  const selectedDaysAtLimit = selectedDays.filter(
    (day) => (visibleWeekHabitCounts[day] || 0) >= 5
  );

  useEffect(() => {
    if (!open) return;

    async function loadCategories() {
      setIsLoadingCategories(true);

      try {
        const data = await getHabitCategories();
        setCategories(data);
      } catch (error) {
        console.error("Failed to load habit categories:", error);
        setCategories([]);
      } finally {
        setIsLoadingCategories(false);
      }
    }

    loadCategories();
  }, [open]);

  useEffect(() => {
    if (!categoryId) {
      setHabits([]);
      setHabitId("");
      return;
    }

    async function loadHabits() {
      setIsLoadingHabits(true);
      setHabitId("");

      try {
        const data = await getHabitsByCategory(Number(categoryId));
        setHabits(data);
      } catch (error) {
        console.error("Failed to load habits:", error);
        setHabits([]);
      } finally {
        setIsLoadingHabits(false);
      }
    }

    loadHabits();
  }, [categoryId]);

  useEffect(() => {
    if (isCustomHabit) {
      setSelectedIcon(getDefaultIconForCategory(selectedCategory));
      return;
    }

    if (selectedHabit?.icon) {
      setSelectedIcon(selectedHabit.icon);
      return;
    }

    setSelectedIcon(getDefaultIconForCategory(selectedCategory));
  }, [isCustomHabit, selectedHabit, selectedCategory]);

  const toggleDay = (day: WeekDay) => {
    setSelectedDays((prev) =>
      prev.includes(day)
        ? prev.filter((selectedDay) => selectedDay !== day)
        : [...prev, day]
    );
  };

  const resetForm = () => {
    setCategoryId("");
    setHabitId("");
    setIsCustomHabit(false);
    setCustomHabitName("");
    setSelectedIcon("Target");
    setSelectedDays([]);
    setDurationMinutes(30);
    setPlanMonths("1");
    setHabits([]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!categoryId) {
      alert("Please choose a category.");
      return;
    }

    if (isCustomHabit && !customHabitName.trim()) {
      alert("Please enter a custom habit name.");
      return;
    }

    if (!isCustomHabit && !habitId) {
      alert("Please choose a habit.");
      return;
    }

    if (selectedDays.length === 0) {
      alert("Please choose at least one day of the week.");
      return;
    }

    if (selectedDaysAtLimit.length > 0) {
      const labels = selectedDaysAtLimit
        .map((day) => WEEK_DAYS.find((weekDay) => weekDay.value === day)?.label)
        .join(", ");

      alert(
        `${labels} already has 5 habits in the visible week. Maximum is 5 habits per day.`
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const plan = await createHabitPlan({
        category_id: Number(categoryId),
        habit_id: isCustomHabit ? undefined : Number(habitId),
        is_custom: isCustomHabit,
        custom_habit_name: isCustomHabit ? customHabitName.trim() : undefined,
        selected_icon: selectedIcon,
        selected_days: selectedDays,
        duration_minutes: durationMinutes,
        plan_months: Number(planMonths),
      });

      onHabitPlanCreated(plan);
      resetForm();
      onOpenChange(false);
    } catch (error: any) {
      console.error("Failed to create habit plan:", error);

      const backendMessage =
        error?.response?.data?.message ||
        Object.values(error?.response?.data?.errors || {})
          .flat()
          .join("\n");

      alert(backendMessage || "Failed to create habit plan.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const durationLabel =
    durationMinutes >= 60
      ? `${durationMinutes / 60} hour${durationMinutes === 60 ? "" : "s"}`
      : `${durationMinutes} minutes`;

  const SelectedIcon = getIconComponent(selectedIcon);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto border-2 border-border bg-card [box-shadow:var(--shadow-brutal-lg)] rounded-xl">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-bold">
            Add Habit Plan
          </DialogTitle>

          <DialogDescription>
            Choose a habit or create your own, select an icon, set days,
            duration, and plan length.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="font-bold">Category</Label>

              <Select
                value={categoryId}
                onValueChange={setCategoryId}
                disabled={isLoadingCategories || isSubmitting}
              >
                <SelectTrigger>
                  <SelectValue
                    placeholder={
                      isLoadingCategories
                        ? "Loading categories..."
                        : "Choose category"
                    }
                  />
                </SelectTrigger>

                <SelectContent>
                  {categories.map((category) => {
                    const Icon = getIconComponent(
                      category.icon || getDefaultIconForCategory(category)
                    );

                    return (
                      <SelectItem
                        key={category.id}
                        value={category.id.toString()}
                      >
                        <span className="inline-flex items-center gap-2">
                          <Icon className="w-4 h-4" />
                          {category.name}
                        </span>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="font-bold">Habit Type</Label>

              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant={!isCustomHabit ? "gradient" : "outline"}
                  onClick={() => setIsCustomHabit(false)}
                  disabled={isSubmitting}
                >
                  Existing Habit
                </Button>

                <Button
                  type="button"
                  variant={isCustomHabit ? "gradient" : "outline"}
                  onClick={() => setIsCustomHabit(true)}
                  disabled={isSubmitting}
                >
                  Custom Habit
                </Button>
              </div>
            </div>
          </div>

          {!isCustomHabit ? (
            <div className="space-y-2">
              <Label className="font-bold">Habit</Label>

              <Select
                value={habitId}
                onValueChange={setHabitId}
                disabled={!categoryId || isLoadingHabits || isSubmitting}
              >
                <SelectTrigger>
                  <SelectValue
                    placeholder={
                      isLoadingHabits ? "Loading habits..." : "Choose habit"
                    }
                  />
                </SelectTrigger>

                <SelectContent>
                  {habits.map((habit) => {
                    const Icon = getIconComponent(
                      habit.icon || getDefaultIconForCategory(selectedCategory)
                    );

                    return (
                      <SelectItem key={habit.id} value={habit.id.toString()}>
                        <span className="inline-flex items-center gap-2">
                          <Icon className="w-4 h-4" />
                          {habit.name}
                          {habit.habit_type === "custom" ? " (Custom)" : ""}
                        </span>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
          ) : (
            <div className="space-y-2">
              <Label className="font-bold">Custom Habit Name</Label>

              <Input
                value={customHabitName}
                onChange={(e) => setCustomHabitName(e.target.value)}
                placeholder="Example: Morning Stretch"
                disabled={isSubmitting}
              />
            </div>
          )}

          <div className="rounded-xl border-2 border-border bg-secondary p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <Label className="font-bold">Icon Selection</Label>
                <p className="text-xs text-muted-foreground font-medium">
                  Default icons are based on category/habit. You can override
                  the icon here.
                </p>
              </div>

              <Badge variant="outline" className="gap-2 bg-card">
                <SelectedIcon className="w-4 h-4" />
                {selectedIconOption?.label || selectedIcon}
              </Badge>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-2">
              {ICON_OPTIONS.map(({ name, label, Icon }) => (
                <Button
                  key={name}
                  type="button"
                  variant={selectedIcon === name ? "gradient" : "outline"}
                  className="h-auto flex-col gap-1 py-2"
                  onClick={() => setSelectedIcon(name)}
                  disabled={isSubmitting}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[10px]">{label}</span>
                </Button>
              ))}
            </div>
          </div>

          {(selectedHabit || isCustomHabit) && (
            <div className="rounded-xl border-2 border-border bg-secondary p-4">
              <p className="font-bold flex items-center gap-2">
                <SelectedIcon className="w-5 h-5" />
                {isCustomHabit
                  ? customHabitName || "Custom Habit"
                  : selectedHabit?.name || "Selected Habit"}
              </p>

              <p className="text-sm text-muted-foreground mt-1">
                {isCustomHabit
                  ? "Custom habit created by you."
                  : selectedHabit?.description || "No description available."}
              </p>
            </div>
          )}

          <div className="space-y-3">
            <Label className="font-bold">Days of the Week</Label>

            <div className="flex flex-wrap gap-2">
              {WEEK_DAYS.map((day) => {
                const selected = selectedDays.includes(day.value);
                const dayCount = visibleWeekHabitCounts[day.value] || 0;
                const isAtLimit = dayCount >= 5;

                return (
                  <Button
                    key={day.value}
                    type="button"
                    size="sm"
                    variant={selected ? "gradient" : "outline"}
                    onClick={() => toggleDay(day.value)}
                    disabled={isSubmitting}
                    className={isAtLimit ? "border-destructive" : ""}
                    title={
                      isAtLimit
                        ? `${day.label} already has 5 habits in visible week`
                        : undefined
                    }
                  >
                    {day.short}
                    <span className="ml-1 text-xs">({dayCount}/5)</span>
                  </Button>
                );
              })}
            </div>

            {selectedDaysAtLimit.length > 0 && (
              <p className="text-sm font-bold text-destructive">
                Selected day already has 5 habits in the visible week. Backend
                will also enforce the full plan limit.
              </p>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <Label className="font-bold">Duration</Label>
              <Badge variant="outline">{durationLabel}</Badge>
            </div>

            <Slider
              min={30}
              max={180}
              step={15}
              value={[durationMinutes]}
              onValueChange={(value) => setDurationMinutes(value[0])}
              disabled={isSubmitting}
            />

            <p className="text-xs text-muted-foreground font-medium">
              Minimum 30 minutes. Maximum 180 minutes / 3 hours.
            </p>
          </div>

          <div className="space-y-2">
            <Label className="font-bold">Plan Length</Label>

            <Select
              value={planMonths}
              onValueChange={setPlanMonths}
              disabled={isSubmitting}
            >
              <SelectTrigger>
                <SelectValue placeholder="Choose plan length" />
              </SelectTrigger>

              <SelectContent>
                {PLAN_MONTH_OPTIONS.map((month) => (
                  <SelectItem key={month} value={month.toString()}>
                    {month} month{month === 1 ? "" : "s"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              variant="gradient"
              disabled={
                isSubmitting ||
                !categoryId ||
                selectedDays.length === 0 ||
                (isCustomHabit ? !customHabitName.trim() : !habitId)
              }
            >
              <Plus className="w-4 h-4 mr-1" />
              {isSubmitting ? "Adding..." : "Add Habit Plan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}