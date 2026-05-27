import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Flag,
  Gift,
  Image,
  LogOut,
  Package,
  Shield,
  Sparkles,
  AlertTriangle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import type { AuthUser } from "@/types";

function getStoredUser(): AuthUser | null {
  const storedUser = localStorage.getItem("habitquest_user");

  if (!storedUser) return null;

  try {
    return JSON.parse(storedUser);
  } catch {
    return null;
  }
}

function AdminNavButton({
  to,
  label,
  icon: Icon,
}: {
  to: string;
  label: string;
  icon: React.ElementType;
}) {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Button
      asChild
      variant={isActive ? "gradient" : "ghost"}
      size="sm"
      className="gap-2 font-bold"
    >
      <Link to={to}>
        <Icon className="h-4 w-4" />
        {label}
      </Link>
    </Button>
  );
}

export function AdminHeader() {
  const navigate = useNavigate();
  const authUser = getStoredUser();

  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const role =
    (authUser as any)?.role ||
    (Array.isArray(authUser?.roles) ? authUser.roles[0] : authUser?.roles) ||
    "user";

  const isSuperAdmin = role === "super_admin";

  function openLogoutModal() {
    setShowLogoutModal(true);
  }

  function closeLogoutModal() {
    setShowLogoutModal(false);
  }

  function confirmLogout() {
    localStorage.removeItem("habitquest_token");
    localStorage.removeItem("habitquest_user");
    navigate("/auth");
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b-2 border-border bg-background/95 backdrop-blur">
        <div className="container flex min-h-16 flex-col gap-3 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center justify-between gap-3">
            <Link to="/admin" className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-border bg-primary text-primary-foreground [box-shadow:var(--shadow-brutal-sm)]">
                <Shield className="h-5 w-5" />
              </div>

              <div>
                <p className="font-display text-xl font-black leading-none">
                  Admin Panel
                </p>
                <p className="text-xs font-bold text-muted-foreground">
                  {isSuperAdmin ? "Super Admin" : "Admin"}
                </p>
              </div>
            </Link>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={openLogoutModal}
              className="gap-2 lg:hidden"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>

          <nav className="flex flex-wrap items-center gap-2">
            <AdminNavButton to="/admin" label="Dashboard" icon={BarChart3} />

            <AdminNavButton
              to="/admin/store"
              label="Store Management"
              icon={Package}
            />

            <AdminNavButton
              to="/admin/reports"
              label="Report Management"
              icon={Flag}
            />

            <AdminNavButton
              to="/admin/appeals"
              label="Appeal Review"
              icon={AlertTriangle}
            />

            <AdminNavButton
              to="/admin/billboards"
              label="Billboards"
              icon={Image}
            />

            {isSuperAdmin && (
              <AdminNavButton
                to="/admin/gamification"
                label="Rewards Management"
                icon={Sparkles}
              />
            )}

            {isSuperAdmin && (
              <AdminNavButton
                to="/admin/partners"
                label="Partner Management"
                icon={Gift}
              />
            )}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={openLogoutModal}
              className="hidden gap-2 lg:inline-flex"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </nav>
        </div>
      </header>

      {showLogoutModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-xl border-2 border-border bg-card p-5 [box-shadow:var(--shadow-brutal)]">
            <div className="mb-4">
              <h2 className="font-display text-xl font-black flex items-center gap-2">
                <LogOut className="h-5 w-5 text-destructive" />
                Confirm Logout
              </h2>

              <p className="mt-2 text-sm font-medium text-muted-foreground">
                Are you sure you want to log out from the admin panel?
              </p>
            </div>

            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={closeLogoutModal}>
                Cancel
              </Button>

              <Button type="button" variant="destructive" onClick={confirmLogout}>
                <LogOut className="mr-1 h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}