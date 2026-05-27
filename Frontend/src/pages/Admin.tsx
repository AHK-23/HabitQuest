import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  Ban,
  BarChart3,
  CheckCircle2,
  Clock,
  FileText,
  Flag,
  Image,
  Loader2,
  Shield,
  Store,
  Trash2,
  UserCheck,
  UserMinus,
  Users,
  XCircle,
} from "lucide-react";


import { AdminHeader } from "@/components/AdminHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import {
  getAdminDashboard,
  type AdminDashboardResponse,
} from "@/api/adminDashboardApi";

import {
  approveAdminModeratorApplication,
  getAdminModeratorManagement,
  rejectAdminModeratorApplication,
  removeAdminModerator,
  type AdminModeratorApplication,
  type AdminModeratorManagementResponse,
  type AdminModeratorUser,
} from "@/api/adminApi";

function formatDateTime(value?: string | null) {
  if (!value) return "N/A";

  return new Date(value).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function StatCard({
  title,
  value,
  icon: Icon,
  tone = "default",
}: {
  title: string;
  value: number;
  icon: React.ElementType;
  tone?: "default" | "success" | "warning" | "danger" | "primary";
}) {
  const toneClass =
    tone === "success"
      ? "bg-success/10 border-success"
      : tone === "warning"
      ? "bg-warning/10 border-warning"
      : tone === "danger"
      ? "bg-destructive/10 border-destructive"
      : tone === "primary"
      ? "bg-primary/10 border-primary"
      : "bg-card border-border";

  return (
    <Card className={`border-2 ${toneClass} [box-shadow:var(--shadow-brutal-sm)]`}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-black uppercase tracking-wide text-muted-foreground">
              {title}
            </p>
            <p className="font-display text-3xl font-black mt-1">{value}</p>
          </div>

          <div className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-border bg-background">
            <Icon className="h-6 w-6 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Admin() {
  const [dashboard, setDashboard] = useState<AdminDashboardResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [moderatorData, setModeratorData] =
  useState<AdminModeratorManagementResponse | null>(null);
const [isLoadingModerators, setIsLoadingModerators] = useState(true);
const [moderatorActionError, setModeratorActionError] = useState("");
const [processingApplicationId, setProcessingApplicationId] = useState<
  number | null
>(null);
const [removeModeratorTarget, setRemoveModeratorTarget] =
  useState<AdminModeratorUser | null>(null);
const [isRemovingModerator, setIsRemovingModerator] = useState(false);
const [removeModeratorError, setRemoveModeratorError] = useState("");

  async function loadDashboard() {
    setIsLoading(true);

    try {
      const data = await getAdminDashboard();
      setDashboard(data);
    } catch (error) {
      console.error("Failed to load admin dashboard:", error);
      setDashboard(null);
    } finally {
      setIsLoading(false);
    }
  }

  const stats = dashboard?.stats;
  const pendingModeratorApplications =
  moderatorData?.pending_applications || [];
const currentModerators = moderatorData?.moderators || [];

async function handleApproveModerator(
  application: AdminModeratorApplication
) {
  setProcessingApplicationId(application.id);
  setModeratorActionError("");

  try {
    await approveAdminModeratorApplication(application.id, {
      admin_note: "Approved from admin dashboard.",
    });

    await Promise.all([loadModeratorManagement(), loadDashboard()]);
  } catch (error: any) {
    console.error("Failed to approve moderator application:", error);

    setModeratorActionError(
      error?.response?.data?.message ||
        error?.response?.data?.errors?.application?.[0] ||
        error?.response?.data?.errors?.user?.[0] ||
        "Failed to approve moderator application."
    );
  } finally {
    setProcessingApplicationId(null);
  }
}

async function handleRejectModerator(
  application: AdminModeratorApplication
) {
  setProcessingApplicationId(application.id);
  setModeratorActionError("");

  try {
    await rejectAdminModeratorApplication(application.id, {
      admin_note: "Rejected from admin dashboard.",
    });

    await loadModeratorManagement();
  } catch (error: any) {
    console.error("Failed to reject moderator application:", error);

    setModeratorActionError(
      error?.response?.data?.message ||
        error?.response?.data?.errors?.application?.[0] ||
        "Failed to reject moderator application."
    );
  } finally {
    setProcessingApplicationId(null);
  }
}

function openRemoveModeratorModal(moderator: AdminModeratorUser) {
  setRemoveModeratorTarget(moderator);
  setRemoveModeratorError("");
}

function closeRemoveModeratorModal() {
  if (isRemovingModerator) return;

  setRemoveModeratorTarget(null);
  setRemoveModeratorError("");
}

async function confirmRemoveModerator() {
  if (!removeModeratorTarget) return;

  setIsRemovingModerator(true);
  setRemoveModeratorError("");

  try {
    await removeAdminModerator(removeModeratorTarget.id);

    setRemoveModeratorTarget(null);
    await Promise.all([loadModeratorManagement(), loadDashboard()]);
  } catch (error: any) {
    console.error("Failed to remove moderator:", error);

    setRemoveModeratorError(
      error?.response?.data?.message ||
        error?.response?.data?.errors?.user?.[0] ||
        "Failed to remove moderator."
    );
  } finally {
    setIsRemovingModerator(false);
  }
}
  async function loadModeratorManagement() {
  setIsLoadingModerators(true);
  setModeratorActionError("");

  try {
    const data = await getAdminModeratorManagement();
    setModeratorData(data);
  } catch (error: any) {
    console.error("Failed to load moderator management:", error);

    setModeratorActionError(
      error?.response?.data?.message ||
        "Failed to load moderator management data."
    );
  } finally {
    setIsLoadingModerators(false);
  }
}

useEffect(() => {
  loadDashboard();
  loadModeratorManagement();
}, []);

  return (
    <div className="min-h-screen bg-background">
      <AdminHeader />

      <main className="container px-4 py-8">
        <section className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl md:text-4xl font-black flex items-center gap-2">
                <BarChart3 className="h-8 w-8 text-primary" />
                Admin Dashboard
              </h1>

              <p className="text-muted-foreground mt-2 font-medium">
                Manage users, reports, billboards, store operations, and moderation activity.
              </p>

              {isLoading && (
                <p className="mt-2 flex items-center gap-2 text-sm font-bold text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading dashboard...
                </p>
              )}
            </div>

            <Button type="button" variant="outline" onClick={loadDashboard}>
              Refresh
            </Button>
          </div>
        </section>

        {stats && (
          <>
            <section className="mb-8 grid sm:grid-cols-2 xl:grid-cols-5 gap-4">
              <StatCard title="Total Users" value={stats.total_users} icon={Users} tone="primary" />
              <StatCard title="Active" value={stats.active_users} icon={UserCheck} tone="success" />
              <StatCard title="Muted" value={stats.muted_users} icon={Clock} tone="warning" />
              <StatCard title="Suspended" value={stats.suspended_users} icon={AlertTriangle} tone="warning" />
              <StatCard title="Banned" value={stats.banned_users} icon={Ban} tone="danger" />
            </section>

            <section className="mb-8 grid md:grid-cols-3 gap-4">
              <Card className="border-2 border-border [box-shadow:var(--shadow-brutal-sm)]">
                <CardContent className="p-4">
                  <p className="text-xs font-black uppercase tracking-wide text-muted-foreground">
                    Staff Roles
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <Badge variant="outline">Super Admins: {stats.super_admins}</Badge>
                    <Badge variant="outline">Admins: {stats.admins}</Badge>
                    <Badge variant="outline">Moderators: {stats.moderators}</Badge>
                    <Badge variant="outline">Users: {stats.normal_users}</Badge>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-2 border-border [box-shadow:var(--shadow-brutal-sm)]">
                <CardContent className="p-4">
                  <p className="text-xs font-black uppercase tracking-wide text-muted-foreground">
                    Reports
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <Badge className="bg-warning text-warning-foreground">
                      Pending: {stats.pending_reports}
                    </Badge>
                    <Badge variant="outline">Reviewing: {stats.reviewing_reports}</Badge>
                    <Badge variant="outline">Resolved: {stats.resolved_reports}</Badge>
                    <Badge variant="outline">Rejected: {stats.rejected_reports}</Badge>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-2 border-border [box-shadow:var(--shadow-brutal-sm)]">
                <CardContent className="p-4">
                  <p className="text-xs font-black uppercase tracking-wide text-muted-foreground">
                    Partners & Billboards
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <Badge variant="outline">
                      Partner Requests: {stats.pending_partner_requests}
                    </Badge>
                    <Badge variant="outline">Active Partners: {stats.active_partners}</Badge>
                    <Badge variant="outline">Active Billboards: {stats.active_billboards}</Badge>
                  </div>
                </CardContent>
              </Card>
            </section>
          </>
        )}

        <section className="mb-8 grid md:grid-cols-3 gap-4">
          <Card className="border-2 border-border [box-shadow:var(--shadow-brutal-sm)]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Store className="h-5 w-5" />
                Store Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground font-medium mb-4">
                Create XP boosters, streak restores, profile frames, and bundles.
              </p>
              <Button asChild variant="gradient">
                <Link to="/admin/store">Open Store</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-2 border-border [box-shadow:var(--shadow-brutal-sm)]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Flag className="h-5 w-5" />
                Report Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground font-medium mb-4">
                Review reports and take moderation actions.
              </p>
              <Button asChild variant="gradient">
                <Link to="/admin/reports">Open Reports</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-2 border-border [box-shadow:var(--shadow-brutal-sm)]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Image className="h-5 w-5" />
                Billboard Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground font-medium mb-4">
                Edit the user-side billboard carousel.
              </p>
              <Button asChild variant="gradient">
                <Link to="/admin/billboards">Open Billboards</Link>
              </Button>
            </CardContent>
          </Card>
        </section>
        <section className="mb-8">
  <Card className="border-2 border-border [box-shadow:var(--shadow-brutal)]">
    <CardHeader>
      <CardTitle className="flex items-center gap-2">
        <Shield className="h-5 w-5" />
        Moderator Management
      </CardTitle>
    </CardHeader>

    <CardContent className="space-y-6">
      {isLoadingModerators && (
        <p className="flex items-center gap-2 text-sm font-bold text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading moderator management...
        </p>
      )}

      {moderatorActionError && (
        <div className="rounded-xl border-2 border-destructive bg-destructive/10 p-3">
          <p className="text-sm font-bold text-destructive">
            {moderatorActionError}
          </p>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        <Card className="border-2 border-warning bg-warning/10">
          <CardContent className="p-4">
            <p className="text-xs font-black uppercase text-muted-foreground">
              Pending Applications
            </p>
            <p className="font-display text-3xl font-black mt-1">
              {pendingModeratorApplications.length}
            </p>
          </CardContent>
        </Card>

        <Card className="border-2 border-primary bg-primary/10">
          <CardContent className="p-4">
            <p className="text-xs font-black uppercase text-muted-foreground">
              Current Moderators
            </p>
            <p className="font-display text-3xl font-black mt-1">
              {currentModerators.length}
            </p>
          </CardContent>
        </Card>
      </div>

      <div>
        <h3 className="font-display text-xl font-bold mb-3">
          Pending Moderator Applications
        </h3>

        {pendingModeratorApplications.length === 0 && !isLoadingModerators && (
          <div className="rounded-xl border-2 border-border bg-secondary p-4">
            <p className="font-bold text-muted-foreground">
              No pending moderator applications.
            </p>
          </div>
        )}

        <div className="space-y-3">
          {pendingModeratorApplications.map((application) => {
            const isProcessing = processingApplicationId === application.id;

            return (
              <div
                key={application.id}
                className="rounded-xl border-2 border-border bg-card p-4"
              >
                <div className="flex flex-col xl:flex-row xl:items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold text-lg">
                        {application.user_name}
                      </p>

                      <Badge variant="outline">
                        {application.user_email}
                      </Badge>

                      <Badge className="bg-warning text-warning-foreground">
                        {application.status}
                      </Badge>
                    </div>

                    <p className="text-xs text-muted-foreground font-bold mt-1">
                      Applied: {formatDateTime(application.created_at)}
                    </p>

                    <div className="mt-3 rounded-xl border-2 border-border bg-secondary p-3">
                      <p className="text-xs font-black uppercase text-muted-foreground">
                        Reason
                      </p>
                      <p className="mt-1 text-sm font-medium">
                        {application.reason}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="gradient"
                      size="sm"
                      disabled={isProcessing}
                      onClick={() => handleApproveModerator(application)}
                    >
                      <CheckCircle2 className="h-4 w-4 mr-1" />
                      {isProcessing ? "Processing..." : "Accept"}
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isProcessing}
                      onClick={() => handleRejectModerator(application)}
                    >
                      <XCircle className="h-4 w-4 mr-1" />
                      Reject
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="font-display text-xl font-bold mb-3">
          Current Moderator List
        </h3>

        {currentModerators.length === 0 && !isLoadingModerators && (
          <div className="rounded-xl border-2 border-border bg-secondary p-4">
            <p className="font-bold text-muted-foreground">
              No current moderators.
            </p>
          </div>
        )}

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
          {currentModerators.map((moderator) => (
            <div
              key={moderator.id}
              className="rounded-xl border-2 border-border bg-secondary p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-bold">{moderator.name}</p>
                  <p className="text-xs font-medium text-muted-foreground">
                    {moderator.email}
                  </p>

                  <div className="mt-2 flex flex-wrap gap-2">
                    <Badge className="bg-primary text-primary-foreground">
                      Moderator
                    </Badge>

                    <Badge variant="outline">{moderator.status}</Badge>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => openRemoveModeratorModal(moderator)}
                >
                  <UserMinus className="h-4 w-4 mr-1" />
                  Remove
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </CardContent>
  </Card>
</section>

        <section className="grid xl:grid-cols-2 gap-6">
          <Card className="border-2 border-border [box-shadow:var(--shadow-brutal)]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Flag className="h-5 w-5" />
                Recent Reports
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-3">
              {dashboard?.recent_reports.length === 0 && (
                <p className="text-sm font-medium text-muted-foreground">
                  No recent reports.
                </p>
              )}

              {dashboard?.recent_reports.map((report) => (
                <div
                  key={report.id}
                  className="rounded-xl border-2 border-border bg-card p-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold">
                      #{report.id} {report.reportable_type} report
                    </p>
                    <Badge variant="outline">{report.status}</Badge>
                  </div>

                  <p className="text-sm text-muted-foreground mt-1">
                    Reason: <span className="font-bold">{report.reason}</span>
                  </p>

                  <p className="text-xs text-muted-foreground mt-1">
                    By {report.reporter_name} • {formatDateTime(report.created_at)}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-2 border-border [box-shadow:var(--shadow-brutal)]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Image className="h-5 w-5" />
                Recent Billboards
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-3">
              {dashboard?.recent_billboards.length === 0 && (
                <p className="text-sm font-medium text-muted-foreground">
                  No billboard records.
                </p>
              )}

              {dashboard?.recent_billboards.map((billboard) => (
                <div
                  key={billboard.id}
                  className="rounded-xl border-2 border-border bg-card p-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold">#{billboard.id} {billboard.title}</p>
                    <Badge variant="outline">{billboard.status}</Badge>
                  </div>

                  <p className="text-xs text-muted-foreground mt-1">
                    Order: {billboard.display_order} • Created{" "}
                    {formatDateTime(billboard.created_at)}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>

        {dashboard?.can_view_audit_logs && (
          <section className="mt-8">
            <Card className="border-2 border-primary bg-primary/5 [box-shadow:var(--shadow-brutal)]">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Recent Audit Logs
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-3">
                {dashboard.audit_logs.length === 0 && (
                  <p className="text-sm font-medium text-muted-foreground">
                    No audit logs yet.
                  </p>
                )}

                {dashboard.audit_logs.map((log) => (
                  <div
                    key={log.id}
                    className="rounded-xl border-2 border-border bg-card p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-bold">{log.action}</p>
                      <Badge variant="outline">{log.actor_role}</Badge>
                    </div>

                    <p className="text-sm text-muted-foreground mt-1">
                      {log.description || "No description."}
                    </p>

                    <p className="text-xs text-muted-foreground mt-1">
                      {log.actor_name || log.actor_email || `User #${log.actor_id}`} •{" "}
                      {formatDateTime(log.created_at)}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </section>
        )}

        {!dashboard && !isLoading && (
          <Card className="border-2 border-destructive bg-destructive/10 mt-8">
            <CardContent className="p-6">
              <p className="font-bold text-destructive">
                Failed to load admin dashboard.
              </p>
            </CardContent>
          </Card>
        )}
      </main>
      {removeModeratorTarget && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
    <Card className="w-full max-w-md border-2 border-border bg-card [box-shadow:var(--shadow-brutal)]">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trash2 className="h-5 w-5 text-destructive" />
          Remove Moderator
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="text-sm font-medium text-muted-foreground">
          Are you sure you want to remove{" "}
          <span className="font-bold text-foreground">
            {removeModeratorTarget.name}
          </span>{" "}
          from the moderator list? The user will become a normal user again.
        </p>

        {removeModeratorError && (
          <div className="rounded-xl border-2 border-destructive bg-destructive/10 p-3">
            <p className="text-sm font-bold text-destructive">
              {removeModeratorError}
            </p>
          </div>
        )}

        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={closeRemoveModeratorModal}
            disabled={isRemovingModerator}
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant="destructive"
            onClick={confirmRemoveModerator}
            disabled={isRemovingModerator}
          >
            {isRemovingModerator ? "Removing..." : "Remove Moderator"}
          </Button>
        </div>
      </CardContent>
    </Card>
  </div>
)}
    </div>
  );
}