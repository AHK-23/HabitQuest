import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock,
  Gem,
  Heart,
  Loader2,
  Plus,
  RefreshCcw,
  Search,
  Target,
  Trophy,
  Users,
  Zap,
} from "lucide-react";

import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";

import {
  createChallenge,
  getChallenges,
  joinChallenge,
  type Challenge,
  type CreateChallengeRequest,
} from "@/api/challengeApi";

import type { AuthUser } from "@/types";

type ChallengeCategory = "all" | "health" | "education" | "creative" | "joined";

type ModalState =
  | { type: "join"; challenge: Challenge }
  | { type: "create" }
  | null;

const categoryConfig = {
  health: {
    label: "Health",
    color: "bg-success/20 text-success",
    icon: Heart,
    categoryId: 1,
  },
  education: {
    label: "Education",
    color: "bg-primary/20 text-primary",
    icon: BookOpen,
    categoryId: 2,
  },
  creative: {
    label: "Creative",
    color: "bg-accent/20 text-accent",
    icon: Target,
    categoryId: 3,
  },
  general: {
    label: "General",
    color: "bg-muted text-muted-foreground",
    icon: Trophy,
    categoryId: null,
  },
};

function toDateInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getTodayDateInput() {
  return toDateInputValue(new Date());
}

function getMaxChallengeDateInput() {
  const date = new Date();
  date.setDate(date.getDate() + 7);

  return toDateInputValue(date);
}

function getDaysLeft(endDate: string): number {
  const today = new Date();
  const end = new Date(endDate);
  const diffTime = end.getTime() - today.getTime();

  return Math.max(Math.ceil(diffTime / (1000 * 60 * 60 * 24)), 0);
}

function getChallengeCategory(challenge: Challenge) {
  if (challenge.category_slug === "health" || challenge.category_id === 1) {
    return categoryConfig.health;
  }

  if (
    challenge.category_slug === "education" ||
    challenge.category_id === 2
  ) {
    return categoryConfig.education;
  }

  if (challenge.category_slug === "creative" || challenge.category_id === 3) {
    return categoryConfig.creative;
  }

  return categoryConfig.general;
}

function getCategoryIdFromFilter(category: Exclude<ChallengeCategory, "all" | "joined">) {
  if (category === "health") return 1;
  if (category === "education") return 2;
  if (category === "creative") return 3;

  return null;
}

function getErrorMessage(error: any) {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.errors?.gems?.[0] ||
    error?.response?.data?.errors?.level?.[0] ||
    error?.response?.data?.errors?.start_date?.[0] ||
    error?.response?.data?.errors?.end_date?.[0] ||
    error?.response?.data?.errors?.challenge?.[0] ||
    "Action failed. Please try again."
  );
}

export default function Challenges() {
  const storedUser = localStorage.getItem("habitquest_user");
  const authUser: AuthUser | null = storedUser ? JSON.parse(storedUser) : null;

  const userLevel = authUser?.profile?.current_level || 1;
  const userGems = authUser?.profile?.gems || 0;

  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [filter, setFilter] = useState<ChallengeCategory>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [modalState, setModalState] = useState<ModalState>(null);
  const [modalError, setModalError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [createForm, setCreateForm] = useState<CreateChallengeRequest>({
    title: "",
    description: "",
    category_id: 1,
    start_date: getTodayDateInput(),
    end_date: getTodayDateInput(),
    max_participants: null,
  });

  async function loadChallenges() {
    setIsLoading(true);

    try {
      const data = await getChallenges();
      setChallenges(data);
    } catch (error) {
      console.error("Failed to load challenges:", error);
      setModalError("Failed to load challenges.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadChallenges();
  }, []);

  const filteredChallenges = useMemo(() => {
    return challenges.filter((challenge) => {
      const category = getChallengeCategory(challenge);
      const matchesCategory =
        filter === "all" ||
        (filter === "joined" &&
          challenge.user_participation_status === "joined") ||
        category.label.toLowerCase() === filter;

      const normalizedSearch = searchTerm.trim().toLowerCase();
      const matchesSearch =
        normalizedSearch === "" ||
        challenge.title.toLowerCase().includes(normalizedSearch) ||
        challenge.description.toLowerCase().includes(normalizedSearch) ||
        (challenge.category_name || "").toLowerCase().includes(normalizedSearch);

      return matchesCategory && matchesSearch;
    });
  }, [challenges, filter, searchTerm]);

  const completedChallenges = challenges.filter(
  (challenge) => challenge.user_participation_status === "completed"
).length;

  function openJoinModal(challenge: Challenge) {
    setModalError("");
    setSuccessMessage("");
    setModalState({ type: "join", challenge });
  }

  function openCreateModal() {
    setModalError("");
    setSuccessMessage("");
    setCreateForm({
      title: "",
      description: "",
      category_id: 1,
      start_date: getTodayDateInput(),
      end_date: getTodayDateInput(),
      max_participants: null,
    });
    setModalState({ type: "create" });
  }

  function closeModal() {
    if (isSubmitting) return;

    setModalState(null);
    setModalError("");
    setSuccessMessage("");
  }

  async function confirmJoinChallenge() {
    if (!modalState || modalState.type !== "join") return;

    const challenge = modalState.challenge;

    if (userLevel < challenge.minimum_level) {
      setModalError(`You need to be at least level ${challenge.minimum_level} to join.`);
      return;
    }

    if (userGems < challenge.join_gem_cost) {
      setModalError(`Insufficient gems. You need ${challenge.join_gem_cost} gems to join this challenge.`);
      return;
    }

    setIsSubmitting(true);
    setModalError("");
    setSuccessMessage("");

    try {
      const result = await joinChallenge(challenge.id);

      setSuccessMessage(
        result.message || "Challenge joined successfully. 100 gems were used."
      );

      await loadChallenges();
    } catch (error: any) {
      console.error("Join challenge failed:", error);
      setModalError(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function submitCreateChallenge() {
    if (userLevel < 10) {
      setModalError("You must be at least level 10 to create a challenge.");
      return;
    }

    if (userGems < 200) {
      setModalError("Insufficient gems. You need 200 gems to create a challenge.");
      return;
    }

    if (!createForm.title.trim()) {
      setModalError("Challenge name is required.");
      return;
    }

    if (!createForm.description.trim()) {
      setModalError("Challenge description is required.");
      return;
    }

    const start = new Date(createForm.start_date);
    const end = new Date(createForm.end_date);
    const today = new Date(getTodayDateInput());
    const maxDate = new Date(getMaxChallengeDateInput());

    if (start < today || end < today) {
      setModalError("Challenge date cannot be in the past.");
      return;
    }

    if (start > maxDate || end > maxDate) {
      setModalError("Challenge date must be within 7 days from today.");
      return;
    }

    if (end < start) {
      setModalError("End date cannot be before start date.");
      return;
    }

    setIsSubmitting(true);
    setModalError("");
    setSuccessMessage("");

    try {
      const result = await createChallenge({
        ...createForm,
        title: createForm.title.trim(),
        description: createForm.description.trim(),
      });

      setSuccessMessage(
        result.message || "Challenge created successfully. 200 gems were used."
      );

      await loadChallenges();
    } catch (error: any) {
      console.error("Create challenge failed:", error);
      setModalError(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Header
        userName={authUser?.name || "Player"}
        level={userLevel}
        streak={0}
      />

      <main className="container px-4 py-8">
        <section className="mb-8 animate-fade-in">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl md:text-4xl font-bold">
                Community Challenges
              </h1>

              <p className="text-muted-foreground mt-2 font-medium">
                Join challenge tasks, spend gems to enter, complete them from
                your habit schedule, and earn XP with the community.
              </p>

              {isLoading && (
                <p className="text-sm text-muted-foreground mt-2 font-bold flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Loading challenges...
                </p>
              )}
            </div>

            <Button type="button" variant="gradient" onClick={openCreateModal}>
              <Plus className="w-4 h-4 mr-1" />
              Create Challenge
            </Button>
          </div>
        </section>

<section className="mb-8 max-w-sm">
  <StatCard
    label="Completed Challenges"
    value={completedChallenges}
    icon={Trophy}
  />
</section>

        <section className="mb-6 rounded-xl border-2 border-border bg-card p-4 [box-shadow:var(--shadow-brutal-sm)]">
          <div className="flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
            <div className="relative w-full lg:max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search challenges..."
                className="pl-9"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {(["all", "health", "education", "creative", "joined"] as const).map(
                (item) => (
                  <Button
                    key={item}
                    variant={filter === item ? "gradient" : "outline"}
                    size="sm"
                    onClick={() => setFilter(item)}
                    className="capitalize"
                  >
                    {item === "joined" ? "My Challenges" : item}
                  </Button>
                )
              )}

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={loadChallenges}
              >
                <RefreshCcw className="w-4 h-4 mr-1" />
                Refresh
              </Button>
            </div>
          </div>
        </section>

        {!isLoading && filteredChallenges.length === 0 && (
          <Card>
            <CardContent className="p-6">
              <p className="text-muted-foreground font-medium">
                No challenges found.
              </p>
            </CardContent>
          </Card>
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredChallenges.map((challenge, index) => (
            <ChallengeCard
              key={challenge.id}
              challenge={challenge}
              index={index}
              userLevel={userLevel}
              userGems={userGems}
              onJoin={openJoinModal}
            />
          ))}
        </div>
      </main>

      {modalState?.type === "join" && (
        <ModalShell title="Join Challenge" onClose={closeModal}>
          <div className="rounded-xl border-2 border-border bg-secondary p-4">
            <p className="font-bold">{modalState.challenge.title}</p>
            <p className="text-sm text-muted-foreground font-medium mt-1">
              Joining this challenge costs 100 gems. After joining, the challenge
              will appear in your habit schedule card until you complete it.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <InfoBox label="Minimum Level" value={`Level ${modalState.challenge.minimum_level}`} />
            <InfoBox label="Join Cost" value={`${modalState.challenge.join_gem_cost} gems`} />
            <InfoBox label="Completion Reward" value={`${modalState.challenge.xp_reward} XP`} />
            <InfoBox
              label="Your Gems"
              value={`${userGems} gems`}
              danger={userGems < modalState.challenge.join_gem_cost}
            />
          </div>

          {successMessage && <SuccessBox message={successMessage} />}
          {modalError && <ErrorBox message={modalError} />}

          <ModalActions
            isSubmitting={isSubmitting}
            successMessage={successMessage}
            submitLabel="Confirm Join"
            onCancel={closeModal}
            onSubmit={confirmJoinChallenge}
          />
        </ModalShell>
      )}

      {modalState?.type === "create" && (
        <ModalShell title="Create Challenge" onClose={closeModal}>
          <div className="rounded-xl border-2 border-border bg-secondary p-4">
            <p className="font-bold">Create Challenge Rules</p>
            <p className="text-sm text-muted-foreground font-medium mt-1">
              You need level 10 and 200 gems to create a challenge. Challenge
              date must be within 7 days from today.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <Field label="Challenge Name">
              <Input
                value={createForm.title}
                onChange={(event) =>
                  setCreateForm((prev) => ({
                    ...prev,
                    title: event.target.value,
                  }))
                }
                placeholder="Example: 7-Day Running Challenge"
              />
            </Field>

            <Field label="Habit Category">
              <select
                value={createForm.category_id || 1}
                onChange={(event) =>
                  setCreateForm((prev) => ({
                    ...prev,
                    category_id: Number(event.target.value),
                  }))
                }
                className="h-10 w-full rounded-md border-2 border-border bg-background px-3"
              >
                <option value={1}>Health</option>
                <option value={2}>Education</option>
                <option value={3}>Creative</option>
              </select>
            </Field>

            <Field label="Start Date">
              <Input
                type="date"
                min={getTodayDateInput()}
                max={getMaxChallengeDateInput()}
                value={createForm.start_date}
                onChange={(event) =>
                  setCreateForm((prev) => ({
                    ...prev,
                    start_date: event.target.value,
                    end_date:
                      prev.end_date < event.target.value
                        ? event.target.value
                        : prev.end_date,
                  }))
                }
              />
            </Field>

            <Field label="End Date">
              <Input
                type="date"
                min={createForm.start_date || getTodayDateInput()}
                max={getMaxChallengeDateInput()}
                value={createForm.end_date}
                onChange={(event) =>
                  setCreateForm((prev) => ({
                    ...prev,
                    end_date: event.target.value,
                  }))
                }
              />
            </Field>
          </div>

          <Field label="Description">
            <Textarea
              value={createForm.description}
              onChange={(event) =>
                setCreateForm((prev) => ({
                  ...prev,
                  description: event.target.value,
                }))
              }
              placeholder="Describe what users need to do."
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <InfoBox label="Create Cost" value="200 gems" />
            <InfoBox label="Your Gems" value={`${userGems} gems`} danger={userGems < 200} />
            <InfoBox label="Minimum Level" value="Level 10" />
            <InfoBox label="Completion Reward" value="500 XP" />
          </div>

          {successMessage && <SuccessBox message={successMessage} />}
          {modalError && <ErrorBox message={modalError} />}

          <ModalActions
            isSubmitting={isSubmitting}
            successMessage={successMessage}
            submitLabel="Create Challenge"
            onCancel={closeModal}
            onSubmit={submitCreateChallenge}
          />
        </ModalShell>
      )}
    </div>
  );
}

function ChallengeCard({
  challenge,
  index,
  userLevel,
  userGems,
  onJoin,
}: {
  challenge: Challenge;
  index: number;
  userLevel: number;
  userGems: number;
  onJoin: (challenge: Challenge) => void;
}) {
  const category = getChallengeCategory(challenge);
  const CategoryIcon = category.icon;

  const isJoined = challenge.user_participation_status === "joined";
  const isCompleted = challenge.user_participation_status === "completed";
  const progress = challenge.user_progress || 0;
  const daysLeft = getDaysLeft(challenge.end_date);

  const cannotJoinLevel = userLevel < challenge.minimum_level;
  const cannotJoinGems = userGems < challenge.join_gem_cost;

  return (
    <Card
      className="border-2 border-border hover:translate-x-[-2px] hover:translate-y-[-2px] hover:[box-shadow:var(--shadow-brutal-lg)] transition-all duration-150 animate-fade-in"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-xl border-2 border-border bg-secondary flex items-center justify-center shrink-0">
              <CategoryIcon className="w-6 h-6" />
            </div>

            <div className="min-w-0">
              <CardTitle className="text-base leading-tight truncate">
                {challenge.title}
              </CardTitle>

              <Badge
                variant="outline"
                className={`mt-1 text-[10px] ${category.color}`}
              >
                {category.label}
              </Badge>
            </div>
          </div>

          <div className="flex flex-col gap-1 items-end">
            {isJoined && (
              <Badge className="bg-success text-white text-[10px]">
                Joined
              </Badge>
            )}

            {isCompleted && (
              <Badge className="bg-primary text-primary-foreground text-[10px]">
                Completed
              </Badge>
            )}

            {challenge.is_creator && (
              <Badge variant="outline" className="text-[10px]">
                Creator
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
          {challenge.description}
        </p>

        {(isJoined || isCompleted) && (
          <div>
            <div className="flex justify-between text-xs text-muted-foreground mb-1 font-bold">
              <span>Your progress</span>
              <span>{progress}%</span>
            </div>

            <Progress value={progress} className="h-2" />
          </div>
        )}

        <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground font-medium">
          <span className="flex items-center gap-1">
            <Users className="w-3 h-3" />
            {challenge.participants_count || 0}
            {challenge.max_participants
              ? `/${challenge.max_participants}`
              : ""}
          </span>

          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {daysLeft}d left
          </span>

          <span className="flex items-center gap-1">
            <Zap className="w-3 h-3 text-primary" />
            {challenge.xp_reward} XP
          </span>

          <span className="flex items-center gap-1">
            <Gem className="w-3 h-3 text-primary" />
            {challenge.join_gem_cost} gems
          </span>

          <span className="flex items-center gap-1">
            <CalendarDays className="w-3 h-3" />
            {challenge.start_date}
          </span>

          <span className="flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            {challenge.completed_count} completed
          </span>
        </div>

        <div className="text-xs text-muted-foreground font-bold">
          Minimum Level: {challenge.minimum_level}
        </div>

        {!isJoined && !isCompleted && cannotJoinLevel && (
          <p className="text-xs font-bold text-destructive">
            You need level {challenge.minimum_level}.
          </p>
        )}

        {!isJoined && !isCompleted && !cannotJoinLevel && cannotJoinGems && (
          <p className="text-xs font-bold text-destructive">
            Insufficient gems. You need {challenge.join_gem_cost} gems.
          </p>
        )}

        <Button
          variant={isJoined || isCompleted ? "outline" : "gradient"}
          size="sm"
          className="w-full"
          onClick={() => onJoin(challenge)}
          disabled={isJoined || isCompleted || cannotJoinLevel || cannotJoinGems}
        >
          {isCompleted
            ? "Completed"
            : isJoined
            ? "Joined - Complete from Habit Schedule"
            : "Join Challenge"}
        </Button>
      </CardContent>
    </Card>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  icon: React.ElementType;
}) {
  return (
    <Card>
      <CardContent className="p-4 flex items-center gap-3">
        <div className="p-2 rounded-lg border-2 border-border bg-primary/10">
          <Icon className="w-5 h-5 text-primary" />
        </div>

        <div>
          <p className="text-xl font-bold">{value}</p>
          <p className="text-xs text-muted-foreground font-medium">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function InfoBox({
  label,
  value,
  danger = false,
}: {
  label: string;
  value: string;
  danger?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border-2 p-3 ${
        danger
          ? "border-destructive bg-destructive/10"
          : "border-border bg-secondary"
      }`}
    >
      <p className="text-xs font-bold text-muted-foreground">{label}</p>
      <p className={`font-black ${danger ? "text-destructive" : ""}`}>
        {value}
      </p>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function SuccessBox({ message }: { message: string }) {
  return (
    <div className="rounded-xl border-2 border-success bg-success/10 p-3">
      <p className="text-sm font-bold text-success">{message}</p>
    </div>
  );
}

function ErrorBox({ message }: { message: string }) {
  return (
    <div className="rounded-xl border-2 border-destructive bg-destructive/10 p-3">
      <p className="text-sm font-bold text-destructive">{message}</p>
    </div>
  );
}

function ModalShell({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <Card className="max-h-[90vh] w-full max-w-3xl overflow-y-auto border-2 border-border bg-card [box-shadow:var(--shadow-brutal)]">
        <CardHeader className="p-4 pb-2">
          <div className="flex items-center justify-between gap-3">
            <CardTitle>{title}</CardTitle>

            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-4 p-4 pt-2">{children}</CardContent>
      </Card>
    </div>
  );
}

function ModalActions({
  isSubmitting,
  successMessage,
  submitLabel,
  onCancel,
  onSubmit,
}: {
  isSubmitting: boolean;
  successMessage: string;
  submitLabel: string;
  onCancel: () => void;
  onSubmit: () => void;
}) {
  return (
    <div className="flex justify-end gap-3">
      <Button
        type="button"
        variant="outline"
        onClick={onCancel}
        disabled={isSubmitting}
      >
        {successMessage ? "Close" : "Cancel"}
      </Button>

      {!successMessage && (
        <Button
          type="button"
          variant="gradient"
          onClick={onSubmit}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Processing..." : submitLabel}
        </Button>
      )}
    </div>
  );
}