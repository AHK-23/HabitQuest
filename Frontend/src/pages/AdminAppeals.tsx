import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  CheckCircle2,
  Clock,
  RefreshCcw,
  ShieldAlert,
  XCircle,
} from "lucide-react";

import { AdminHeader } from "@/components/AdminHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

import {
  acceptAdminAppeal,
  getAdminAppeals,
  rejectAdminAppeal,
  type AdminBanAppeal,
  type AdminAppealStats,
  type AppealStatus,
} from "@/api/adminAppealApi";

type FilterStatus = "all" | AppealStatus;

type ReviewModal =
  | {
      type: "accept" | "reject";
      appeal: AdminBanAppeal;
    }
  | null;

function formatDate(value?: string | null) {
  if (!value) return "N/A";

  return new Date(value).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function statusBadge(status: AppealStatus) {
  if (status === "pending") {
    return <Badge className="bg-warning text-warning-foreground">Pending</Badge>;
  }

  if (status === "accepted") {
    return <Badge className="bg-success text-white">Accepted</Badge>;
  }

  return <Badge variant="destructive">Rejected</Badge>;
}

function userStatusBadge(status: string) {
  if (status === "banned") return <Badge variant="destructive">Banned</Badge>;

  if (status === "suspended") {
    return <Badge className="bg-warning text-warning-foreground">Suspended</Badge>;
  }

  if (status === "active") {
    return <Badge className="bg-success text-white">Active</Badge>;
  }

  return <Badge variant="outline">{status}</Badge>;
}

export default function AdminAppeals() {
  const [appeals, setAppeals] = useState<AdminBanAppeal[]>([]);
  const [stats, setStats] = useState<AdminAppealStats>({
    pending: 0,
    accepted: 0,
    rejected: 0,
    total: 0,
  });

  const [filter, setFilter] = useState<FilterStatus>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [reviewModal, setReviewModal] = useState<ReviewModal>(null);
  const [adminNote, setAdminNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resultMessage, setResultMessage] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  async function loadAppeals() {
    setIsLoading(true);

    try {
      const data = await getAdminAppeals(filter);
      setAppeals(data.appeals);
      setStats(data.stats);
    } catch (error: any) {
      console.error("Failed to load appeals:", error);
      setResultMessage({
        type: "error",
        message:
          error?.response?.data?.message || "Failed to load ban appeals.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadAppeals();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const pendingAppeals = useMemo(
    () => appeals.filter((appeal) => appeal.status === "pending"),
    [appeals]
  );

  function openReviewModal(type: "accept" | "reject", appeal: AdminBanAppeal) {
    setAdminNote("");
    setResultMessage(null);
    setReviewModal({ type, appeal });
  }

  function closeReviewModal() {
    if (isSubmitting) return;

    setReviewModal(null);
    setAdminNote("");
  }

  async function submitReview() {
    if (!reviewModal) return;

    setIsSubmitting(true);
    setResultMessage(null);

    try {
      const result =
        reviewModal.type === "accept"
          ? await acceptAdminAppeal(reviewModal.appeal.id, adminNote.trim())
          : await rejectAdminAppeal(reviewModal.appeal.id, adminNote.trim());

      setResultMessage({
        type: "success",
        message: result.message,
      });

      setReviewModal(null);
      setAdminNote("");
      await loadAppeals();
    } catch (error: any) {
      console.error("Appeal review failed:", error);

      setResultMessage({
        type: "error",
        message:
          error?.response?.data?.message ||
          error?.response?.data?.errors?.appeal?.[0] ||
          "Failed to review appeal.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <AdminHeader />

      <main className="container px-4 py-8">
        <section className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl md:text-4xl font-black flex items-center gap-2">
                <ShieldAlert className="h-8 w-8 text-primary" />
                Appeal Review
              </h1>

              <p className="text-muted-foreground mt-2 font-medium">
                Review ban and suspension appeals. Accepting an appeal restores
                the user account.
              </p>

              {isLoading && (
                <p className="text-sm font-bold text-muted-foreground mt-2">
                  Loading appeals...
                </p>
              )}
            </div>

            <Button type="button" variant="outline" onClick={loadAppeals}>
              <RefreshCcw className="h-4 w-4 mr-1" />
              Refresh
            </Button>
          </div>
        </section>

        <section className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard label="Pending" value={stats.pending} />
          <StatCard label="Accepted" value={stats.accepted} />
          <StatCard label="Rejected" value={stats.rejected} />
          <StatCard label="Total" value={stats.total} />
        </section>

        <section className="mb-6 rounded-xl border-2 border-border bg-card p-4 [box-shadow:var(--shadow-brutal-sm)]">
          <div className="flex flex-wrap gap-2">
            {(["all", "pending", "accepted", "rejected"] as const).map(
              (item) => (
                <Button
                  key={item}
                  type="button"
                  size="sm"
                  variant={filter === item ? "gradient" : "outline"}
                  className="capitalize"
                  onClick={() => setFilter(item)}
                >
                  {item}
                </Button>
              )
            )}
          </div>
        </section>

        {resultMessage && (
          <section className="mb-6">
            <Card
              className={`border-2 ${
                resultMessage.type === "success"
                  ? "border-success bg-success/10"
                  : "border-destructive bg-destructive/10"
              }`}
            >
              <CardContent className="p-4">
                <p
                  className={`font-bold ${
                    resultMessage.type === "success"
                      ? "text-success"
                      : "text-destructive"
                  }`}
                >
                  {resultMessage.message}
                </p>
              </CardContent>
            </Card>
          </section>
        )}

        {!isLoading && appeals.length === 0 && (
          <Card>
            <CardContent className="p-6">
              <p className="text-muted-foreground font-medium">
                No appeals found.
              </p>
            </CardContent>
          </Card>
        )}

        <section className="space-y-4">
          {appeals.map((appeal) => (
            <Card
              key={appeal.id}
              className={`border-2 ${
                appeal.status === "pending"
                  ? "border-warning bg-warning/10 [box-shadow:var(--shadow-brutal-sm)]"
                  : "border-border"
              }`}
            >
              <CardHeader>
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                  <div>
                    <CardTitle className="flex flex-wrap items-center gap-2">
                      Appeal #{appeal.id} — {appeal.user_name}
                      {statusBadge(appeal.status)}
                      {userStatusBadge(appeal.user_status)}
                    </CardTitle>

                    <p className="text-sm text-muted-foreground font-medium mt-1">
                      {appeal.email}
                    </p>
                  </div>

                  <div className="text-xs text-muted-foreground font-bold">
                    Submitted: {formatDate(appeal.created_at)}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="rounded-xl border-2 border-border bg-secondary p-3">
                  <p className="text-xs font-black uppercase text-muted-foreground mb-1">
                    User Appeal Reason
                  </p>
                  <p className="text-sm font-medium whitespace-pre-wrap">
                    {appeal.appeal_reason}
                  </p>
                </div>

                <div className="grid md:grid-cols-3 gap-3">
                  <InfoBox label="Current User Status" value={appeal.user_status} />
                  <InfoBox
                    label="Suspended Until"
                    value={formatDate(appeal.suspended_until)}
                  />
                  <InfoBox label="Banned At" value={formatDate(appeal.banned_at)} />
                </div>

                {appeal.moderation_reason && (
                  <div className="rounded-xl border-2 border-border bg-card p-3">
                    <p className="text-xs font-black uppercase text-muted-foreground mb-1">
                      Moderation Reason
                    </p>
                    <p className="text-sm font-medium">
                      {appeal.moderation_reason}
                    </p>
                  </div>
                )}

                {appeal.status !== "pending" && (
                  <div className="rounded-xl border-2 border-border bg-card p-3">
                    <p className="text-xs font-black uppercase text-muted-foreground mb-1">
                      Admin Decision
                    </p>
                    <p className="text-sm font-medium">
                      Reviewed by: {appeal.reviewed_by_name || "N/A"}
                    </p>
                    <p className="text-sm font-medium">
                      Reviewed at: {formatDate(appeal.reviewed_at)}
                    </p>
                    <p className="text-sm font-medium mt-1">
                      Note: {appeal.admin_note || "No note."}
                    </p>
                  </div>
                )}

                {appeal.status === "pending" && (
                  <div className="flex flex-wrap justify-end gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => openReviewModal("reject", appeal)}
                    >
                      <XCircle className="h-4 w-4 mr-1" />
                      Reject Appeal
                    </Button>

                    <Button
                      type="button"
                      variant="gradient"
                      onClick={() => openReviewModal("accept", appeal)}
                    >
                      <CheckCircle2 className="h-4 w-4 mr-1" />
                      Accept & Restore User
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </section>
      </main>

      {reviewModal && (
        <ModalShell
          title={
            reviewModal.type === "accept"
              ? "Accept Appeal"
              : "Reject Appeal"
          }
        >
          <div className="rounded-xl border-2 border-border bg-secondary p-4">
            <p className="font-bold">
              {reviewModal.appeal.user_name} — {reviewModal.appeal.email}
            </p>

            <p className="text-sm text-muted-foreground font-medium mt-1">
              {reviewModal.type === "accept"
                ? "Accepting this appeal will unban or unsuspend the user and set the account back to active."
                : "Rejecting this appeal keeps the account restricted. The user can submit another appeal later."}
            </p>
          </div>

          <div className="space-y-2">
            <Label>Admin Note</Label>
            <Textarea
              value={adminNote}
              onChange={(event) => setAdminNote(event.target.value)}
              placeholder="Optional note for this decision..."
              className="min-h-28"
            />
          </div>

          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={closeReviewModal}
              disabled={isSubmitting}
            >
              Cancel
            </Button>

            <Button
              type="button"
              variant={reviewModal.type === "accept" ? "gradient" : "destructive"}
              onClick={submitReview}
              disabled={isSubmitting}
            >
              {isSubmitting
                ? "Processing..."
                : reviewModal.type === "accept"
                ? "Accept Appeal"
                : "Reject Appeal"}
            </Button>
          </div>
        </ModalShell>
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <Card className="border-2 border-border [box-shadow:var(--shadow-brutal-sm)]">
      <CardContent className="p-4">
        <p className="text-xs font-black uppercase text-muted-foreground">
          {label}
        </p>
        <p className="font-display text-3xl font-black">{value}</p>
      </CardContent>
    </Card>
  );
}

function InfoBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border-2 border-border bg-secondary p-3">
      <p className="text-xs font-black uppercase text-muted-foreground">
        {label}
      </p>
      <p className="font-bold">{value}</p>
    </div>
  );
}

function ModalShell({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <Card className="max-h-[90vh] w-full max-w-xl overflow-y-auto border-2 border-border bg-card [box-shadow:var(--shadow-brutal)]">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">{children}</CardContent>
      </Card>
    </div>
  );
}