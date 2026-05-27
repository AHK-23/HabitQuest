import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  EyeOff,
  Flag,
  Loader2,
  RefreshCcw,
  ShieldAlert,
  Timer,
  XCircle,
} from "lucide-react";

import { AdminHeader } from "@/components/AdminHeader";
import { Header } from "@/components/Header";
import type { AuthUser } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import {
  banReportedUser,
  getAdminReports,
  muteReportedUser,
  rejectAdminReport,
  removeReportedContent,
  resolveAdminReport,
  suspendReportedUser,
  type AdminReport,
  type AdminReportsResponse,
} from "@/api/adminReportsApi";

type ReportActionType =
  | "resolve"
  | "reject"
  | "remove_content"
  | "mute_user"
  | "suspend_user"
  | "ban_user";

type ReportActionModal = {
  report: AdminReport;
  action: ReportActionType;
} | null;

function getStoredUser(): AuthUser | null {
  const storedUser = localStorage.getItem("habitquest_user");

  if (!storedUser) return null;

  try {
    return JSON.parse(storedUser) as AuthUser;
  } catch {
    return null;
  }
}

function getUserRole(user: AuthUser | null): string {
  if (!user) return "";

  if ((user as any).role) return (user as any).role;

  const roles = (user as any).roles;

  if (Array.isArray(roles) && roles.length > 0) {
    const firstRole = roles[0];

    if (typeof firstRole === "string") return firstRole;

    return firstRole?.name || "";
  }

  return "";
}

function formatDateTime(value?: string | null) {
  if (!value) return "N/A";

  return new Date(value).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getStatusBadgeClass(status: string) {
  if (status === "resolved") return "bg-success text-white";
  if (status === "rejected") return "bg-destructive text-white";
  if (status === "reviewing") return "bg-warning text-warning-foreground";
  return "bg-primary text-primary-foreground";
}

function canTakeAction(report: AdminReport) {
  return report.status === "pending" || report.status === "reviewing";
}

function getActionTitle(action: ReportActionType) {
  switch (action) {
    case "resolve":
      return "Resolve Report";
    case "reject":
      return "Reject Report";
    case "remove_content":
      return "Remove Reported Content";
    case "mute_user":
      return "Mute Reported User";
    case "suspend_user":
      return "Suspend Reported User";
    case "ban_user":
      return "Ban Reported User";
    default:
      return "Report Action";
  }
}

function getActionDescription(action: ReportActionType) {
  switch (action) {
    case "resolve":
      return "This will mark the report as resolved. No more actions will be available for this report.";
    case "reject":
      return "This will reject the report. No more actions will be available for this report.";
    case "remove_content":
      return "This will hide the reported content and resolve the report.";
    case "mute_user":
      return "This will mute the reported user and resolve the report.";
    case "suspend_user":
      return "This will suspend the reported user and resolve the report.";
    case "ban_user":
      return "This will ban the reported user and resolve the report.";
    default:
      return "";
  }
}

function getReportedContentText(report: AdminReport) {
  const content = report.reported_content;

  if (!content) return "Reported content is unavailable or was deleted.";

  if (typeof content.title === "string" && typeof content.body === "string") {
    return `${content.title} — ${content.body}`;
  }

  if (typeof content.body === "string") {
    return content.body;
  }

  if (typeof content.description === "string") {
    return content.description;
  }

  if (typeof content.email === "string") {
    return `${content.name || "User"} — ${content.email}`;
  }

  return JSON.stringify(content);
}
function getReportedImageUrl(report: AdminReport) {
  const content = report.reported_content;

  if (!content) return null;

  const possibleImage =
    content.image_url ||
    content.image_path ||
    content.image ||
    content.attachment_url ||
    content.media_url ||
    content.file_url;

  if (!possibleImage || typeof possibleImage !== "string") {
    return null;
  }

  if (possibleImage.startsWith("http://") || possibleImage.startsWith("https://")) {
    return possibleImage;
  }

  const backendUrl =
    import.meta.env.VITE_API_BASE_URL?.replace("/api", "") ||
    "http://127.0.0.1:8000";

  return `${backendUrl}/${possibleImage.replace(/^\/+/, "")}`;
}

export default function AdminReports() {
  const [reportsData, setReportsData] = useState<AdminReportsResponse | null>(
    null
  );
  const authUser = getStoredUser();
const userRole = getUserRole(authUser);
const isModeratorOnly = userRole === "moderator";
  const [isLoading, setIsLoading] = useState(true);
  const [actionModal, setActionModal] = useState<ReportActionModal>(null);
  const [adminNote, setAdminNote] = useState("");
  const [reason, setReason] = useState("");
  const [durationDays, setDurationDays] = useState(7);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [processingReportId, setProcessingReportId] = useState<number | null>(
    null
  );
  const [actionError, setActionError] = useState("");

  const reports = reportsData?.reports || [];
  const stats = reportsData?.stats;

  async function loadReports() {
    setIsLoading(true);

    try {
      const data = await getAdminReports();
      setReportsData(data);
    } catch (error) {
      console.error("Failed to load reports:", error);
      setReportsData(null);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadReports();
  }, []);

  function openActionModal(report: AdminReport, action: ReportActionType) {
    if (!canTakeAction(report)) return;

    setActionModal({ report, action });
    setAdminNote("");
    setReason("");
    setDurationDays(7);
    setActionError("");
  }

  function closeActionModal() {
    if (isSubmitting) return;

    setActionModal(null);
    setAdminNote("");
    setReason("");
    setDurationDays(7);
    setActionError("");
  }

  async function submitAction() {
    if (!actionModal) return;
    if (!canTakeAction(actionModal.report)) return;

    setIsSubmitting(true);
    setProcessingReportId(actionModal.report.id);
    setActionError("");

    try {
      const reportId = actionModal.report.id;
      const payload = {
        admin_note: adminNote.trim() || null,
      };

      if (actionModal.action === "resolve") {
        await resolveAdminReport(reportId, payload);
      }

      if (actionModal.action === "reject") {
        await rejectAdminReport(reportId, payload);
      }

      if (actionModal.action === "remove_content") {
        await removeReportedContent(reportId, payload);
      }

      if (actionModal.action === "mute_user") {
        await muteReportedUser(reportId, {
          duration_days: durationDays,
          reason: reason.trim() || null,
          admin_note: adminNote.trim() || null,
        });
      }

      if (actionModal.action === "suspend_user") {
        await suspendReportedUser(reportId, {
          duration_days: durationDays,
          reason: reason.trim() || null,
          admin_note: adminNote.trim() || null,
        });
      }

      if (actionModal.action === "ban_user") {
        await banReportedUser(reportId, {
          reason: reason.trim() || null,
          admin_note: adminNote.trim() || null,
        });
      }

      setActionModal(null);
      setAdminNote("");
      setReason("");
      setDurationDays(7);

      await loadReports();
    } catch (error: any) {
      console.error("Failed to perform report action:", error);

      setActionError(
        error?.response?.data?.message ||
          error?.response?.data?.errors?.user?.[0] ||
          error?.response?.data?.errors?.duration_days?.[0] ||
          "Action failed. Please check backend route/controller error."
      );
    } finally {
      setIsSubmitting(false);
      setProcessingReportId(null);
    }
  }

  return (
    <div className="min-h-screen bg-background">
     {isModeratorOnly ? (
  <Header
    userName={authUser?.name || "Moderator"}
    level={authUser?.profile?.current_level || 1}
    streak={0}
  />
) : (
  <AdminHeader />
)}

      <main className="container px-4 py-8">
        <section className="mb-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl md:text-4xl font-black flex items-center gap-2">
                <Flag className="h-8 w-8 text-primary" />
                Report Management
              </h1>

              <p className="text-muted-foreground mt-2 font-medium">
                Review report cards and take one final moderation action.
              </p>

              {isLoading && (
                <p className="mt-2 flex items-center gap-2 text-sm font-bold text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading reports...
                </p>
              )}
            </div>

            <Button type="button" variant="outline" onClick={loadReports}>
              <RefreshCcw className="h-4 w-4 mr-1" />
              Refresh
            </Button>
          </div>
        </section>

        {stats && (
          <section className="mb-5 grid grid-cols-2 md:grid-cols-5 gap-3">
            <Card className="border-2 border-primary bg-primary/10">
              <CardContent className="p-3">
                <p className="text-[11px] font-black uppercase text-muted-foreground">
                  Total
                </p>
                <p className="font-display text-2xl font-black">
                  {stats.total}
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 border-warning bg-warning/10">
              <CardContent className="p-3">
                <p className="text-[11px] font-black uppercase text-muted-foreground">
                  Pending
                </p>
                <p className="font-display text-2xl font-black">
                  {stats.pending}
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 border-border bg-card">
              <CardContent className="p-3">
                <p className="text-[11px] font-black uppercase text-muted-foreground">
                  Reviewing
                </p>
                <p className="font-display text-2xl font-black">
                  {stats.reviewing}
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 border-success bg-success/10">
              <CardContent className="p-3">
                <p className="text-[11px] font-black uppercase text-muted-foreground">
                  Resolved
                </p>
                <p className="font-display text-2xl font-black">
                  {stats.resolved}
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 border-destructive bg-destructive/10">
              <CardContent className="p-3">
                <p className="text-[11px] font-black uppercase text-muted-foreground">
                  Rejected
                </p>
                <p className="font-display text-2xl font-black">
                  {stats.rejected}
                </p>
              </CardContent>
            </Card>
          </section>
        )}

        <section className="space-y-3">
          {reports.length === 0 && !isLoading && (
            <Card className="border-2 border-border">
              <CardContent className="p-5">
                <p className="font-bold text-muted-foreground">
                  No reports found.
                </p>
              </CardContent>
            </Card>
          )}

          {reports.map((report) => {
            const actionAvailable = canTakeAction(report);
            const isProcessing = processingReportId === report.id;
            const contentText = getReportedContentText(report);
const imageUrl = getReportedImageUrl(report);

            return (
              <Card
                key={report.id}
                className={`border-2 ${
                  actionAvailable
                    ? "border-border bg-card"
                    : "border-muted bg-secondary/70"
                } [box-shadow:var(--shadow-brutal-sm)]`}
              >
                <CardHeader className="p-4 pb-2">
                  <div className="flex flex-col xl:flex-row xl:items-start justify-between gap-3">
                    <div className="min-w-0">
                      <CardTitle className="flex flex-wrap items-center gap-2 text-base">
                        <ShieldAlert className="h-4 w-4 text-primary" />
                        Report #{report.id}
                        <Badge className={getStatusBadgeClass(report.status)}>
                          {report.status}
                        </Badge>
                        <Badge variant="outline">{report.reportable_type}</Badge>
                        {!actionAvailable && (
                          <Badge variant="outline" className="bg-background">
                            Action Taken
                          </Badge>
                        )}
                      </CardTitle>

                      <p className="text-xs text-muted-foreground font-medium mt-1">
                        By <span className="font-bold">{report.reporter_name}</span>{" "}
                        • {formatDateTime(report.created_at)}
                      </p>
                    </div>

                    {actionAvailable ? (
                      <div className="flex flex-wrap gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={isProcessing}
                          onClick={() => openActionModal(report, "resolve")}
                          className="h-8 px-2 text-xs"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                          Resolve
                        </Button>

                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={isProcessing}
                          onClick={() => openActionModal(report, "reject")}
                          className="h-8 px-2 text-xs"
                        >
                          <XCircle className="h-3.5 w-3.5 mr-1" />
                          Reject
                        </Button>

                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={isProcessing}
                          onClick={() =>
                            openActionModal(report, "remove_content")
                          }
                          className="h-8 px-2 text-xs"
                        >
                          <EyeOff className="h-3.5 w-3.5 mr-1" />
                          Remove
                        </Button>

                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={isProcessing}
                          onClick={() => openActionModal(report, "mute_user")}
                          className="h-8 px-2 text-xs"
                        >
                          <Timer className="h-3.5 w-3.5 mr-1" />
                          Mute
                        </Button>

                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={isProcessing}
                          onClick={() =>
                            openActionModal(report, "suspend_user")
                          }
                          className="h-8 px-2 text-xs"
                        >
                          <AlertTriangle className="h-3.5 w-3.5 mr-1" />
                          Suspend
                        </Button>

                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          disabled={isProcessing}
                          onClick={() => openActionModal(report, "ban_user")}
                          className="h-8 px-2 text-xs"
                        >
                          <Ban className="h-3.5 w-3.5 mr-1" />
                          Ban
                        </Button>
                      </div>
                    ) : (
                      <div className="rounded-lg border-2 border-border bg-background px-3 py-2">
                        <p className="text-xs font-bold text-muted-foreground">
                          Final action already taken.
                        </p>
                      </div>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="p-4 pt-2 space-y-3">
                  <div className="grid lg:grid-cols-4 gap-3">
                    <div className="rounded-lg border-2 border-border bg-secondary p-2">
                      <p className="text-[10px] font-black uppercase text-muted-foreground">
                        Reason
                      </p>
                      <p className="text-sm font-bold truncate">
                        {report.reason}
                      </p>
                    </div>

                    <div className="rounded-lg border-2 border-border bg-secondary p-2 lg:col-span-3">
                      <p className="text-[10px] font-black uppercase text-muted-foreground">
                        Details
                      </p>
                      <p className="text-sm font-medium line-clamp-2">
                        {report.details || "No additional details."}
                      </p>
                    </div>
                  </div>

<div className="rounded-lg border-2 border-border bg-card p-2">
  <p className="text-[10px] font-black uppercase text-muted-foreground">
    Reported Content
  </p>

  <div className="mt-1 flex gap-3">
    {imageUrl && (
      <img
        src={imageUrl}
        alt="Reported content"
        className="h-20 w-20 shrink-0 rounded-lg border-2 border-border object-cover"
      />
    )}

    <p className="text-sm font-medium line-clamp-3">
      {contentText}
    </p>
  </div>
</div>

 {!actionAvailable && (
  <div className="flex flex-wrap items-center gap-2 rounded-lg border-2 border-primary bg-primary/10 px-3 py-2">
    <Badge className={getStatusBadgeClass(report.status)}>
      {report.status}
    </Badge>

    <span className="text-xs font-bold text-muted-foreground">
      By {report.reviewed_by_name || "N/A"}
    </span>

    <span className="text-xs font-bold text-muted-foreground">
      {formatDateTime(report.reviewed_at)}
    </span>

    {report.admin_note && (
      <span className="max-w-[420px] truncate text-xs font-medium text-muted-foreground">
        Note: {report.admin_note}
      </span>
    )}
  </div>
)}
                </CardContent>
              </Card>
            );
          })}
        </section>
      </main>

      {actionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <Card className="w-full max-w-lg border-2 border-border bg-card [box-shadow:var(--shadow-brutal)]">
            <CardHeader className="p-4 pb-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Flag className="h-5 w-5 text-primary" />
                {getActionTitle(actionModal.action)}
              </CardTitle>
            </CardHeader>

            <CardContent className="p-4 pt-2 space-y-4">
              <p className="text-sm font-medium text-muted-foreground">
                {getActionDescription(actionModal.action)}
              </p>

              <div className="rounded-xl border-2 border-border bg-secondary p-3">
                <p className="text-sm font-bold">
                  Report #{actionModal.report.id}
                </p>
                <p className="text-xs text-muted-foreground font-medium">
                  {actionModal.report.reportable_type} •{" "}
                  {actionModal.report.reason}
                </p>
              </div>

              {(actionModal.action === "mute_user" ||
                actionModal.action === "suspend_user") && (
                <div className="space-y-2">
                  <Label>Duration Days</Label>
                  <select
  value={durationDays}
  onChange={(event) => setDurationDays(Number(event.target.value))}
  className="h-10 w-full rounded-md border-2 border-border bg-background px-3 font-bold"
>
  <option value={1}>1 day</option>
  <option value={2}>2 days</option>
  <option value={3}>3 days</option>
  <option value={4}>4 days</option>
  <option value={5}>5 days</option>
  <option value={6}>6 days</option>
  <option value={7}>7 days</option>
</select>

<p className="text-xs font-bold text-muted-foreground">
  Duration must be from 1 day to 7 days.
</p>
                </div>
              )}

              {(actionModal.action === "mute_user" ||
                actionModal.action === "suspend_user" ||
                actionModal.action === "ban_user") && (
                <div className="space-y-2">
                  <Label>Reason</Label>
                  <Input
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    placeholder="Reason for user moderation"
                    className="border-2 border-border bg-background"
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label>Admin Note</Label>
                <Textarea
                  value={adminNote}
                  onChange={(event) => setAdminNote(event.target.value)}
                  placeholder="Optional note for this report action"
                  className="min-h-20 border-2 border-border bg-background"
                />
              </div>

              {actionError && (
                <div className="rounded-xl border-2 border-destructive bg-destructive/10 p-3">
                  <p className="text-sm font-bold text-destructive">
                    {actionError}
                  </p>
                </div>
              )}

              <div className="flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={closeActionModal}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>

                <Button
                  type="button"
                  variant={
                    actionModal.action === "ban_user"
                      ? "destructive"
                      : "gradient"
                  }
                  onClick={submitAction}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Processing..." : "Confirm Action"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}