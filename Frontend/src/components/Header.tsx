import { useState } from "react";
import {
  BarChart3,
  Coins,
  Gem,
  Home,
  LayoutGrid,
  LogOut,
  Map,
  Package,
  Plus,
  Shield,
  ShoppingBag,
  Trophy,
  User,
  Users,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { LevelBadge } from "./LevelBadge";
import type { AuthUser } from "@/types";

interface HeaderProps {
  userName: string;
  level: number;
  streak: number;
  onAddHabit?: () => void;
}

type UserNavItem = {
  to: string;
  label: string;
  icon: React.ElementType;
};

const userNavItems: UserNavItem[] = [
  {
    to: "/",
    label: "Dashboard",
    icon: Home,
  },
  {
    to: "/community",
    label: "Community",
    icon: Users,
  },
  {
    to: "/challenges",
    label: "Challenges",
    icon: Trophy,
  },
  {
    to: "/level-map",
    label: "Level Map",
    icon: Map,
  },
  {
    to: "/store",
    label: "Store",
    icon: ShoppingBag,
  },
  {
    to: "/inventory",
    label: "Inventory",
    icon: Package,
  },
  {
    to: "/profile",
    label: "Profile",
    icon: User,
  },
  {
    to: "/analytics",
    label: "Analytics",
    icon: BarChart3,
  },
];


function getStoredUser(): AuthUser | null {
  const storedUser = localStorage.getItem("habitquest_user");

  if (!storedUser) return null;

  try {
    return JSON.parse(storedUser) as AuthUser;
  } catch {
    return null;
  }
}

function getRoleNames(user: AuthUser | null): string[] {
  if (!user) return [];

  if ((user as any).role) {
    return [(user as any).role];
  }

  const roles = (user as any).roles;

  if (!Array.isArray(roles)) return [];

  return roles
    .map((role) => {
      if (typeof role === "string") return role;
      return role?.name || null;
    })
    .filter(Boolean);
}

function UserNavButton({
  to,
  label,
  icon: Icon,
}: {
  to: string;
  label: string;
  icon: React.ElementType;
}) {
  const location = useLocation();

  const isActive =
    to === "/"
      ? location.pathname === "/"
      : location.pathname === to || location.pathname.startsWith(`${to}/`);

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

export function Header({ userName, level, streak, onAddHabit }: HeaderProps) {
  const navigate = useNavigate();
  const authUser = getStoredUser();

  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const roleNames = getRoleNames(authUser);

  const isAdmin =
    roleNames.includes("admin") || roleNames.includes("super_admin");

 const isAdminStaff =
  roleNames.includes("admin") || roleNames.includes("super_admin");

const isModerator = roleNames.includes("moderator");

  const coins = authUser?.profile?.coins ?? 0;
  const gems = authUser?.profile?.gems ?? 0;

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
      <header className="sticky top-0 z-50 border-b-2 border-border bg-background/95 backdrop-blur">
        <div className="container flex min-h-16 flex-col gap-3 px-4 py-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center justify-between gap-3">
            <Link
              to={isAdminStaff ? "/admin" : "/"}
              className="flex items-center gap-2"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-border bg-primary text-primary-foreground [box-shadow:var(--shadow-brutal-sm)]">
                <LayoutGrid className="h-5 w-5" />
              </div>

              <div>
                <p className="font-display text-xl font-black leading-none">
                  Habit Quest
                </p>
                <p className="text-xs font-bold text-muted-foreground">
                  {isAdminStaff ? "Staff Console" : `Level ${level} Adventurer`}
                </p>
              </div>
            </Link>

            <div className="flex items-center gap-2 xl:hidden">
              {!isAdminStaff && (
                <Button asChild variant="outline" size="sm" title={userName}>
                  <Link to="/profile">
                    <User className="h-4 w-4" />
                  </Link>
                </Button>
              )}

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={openLogoutModal}
                className="gap-2"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-2">
 {!isAdminStaff &&
  userNavItems.map((item) => (
    <UserNavButton
      key={item.to}
      to={item.to}
      label={item.label}
      icon={item.icon}
    />
  ))}

{isModerator && !isAdminStaff && (
  <UserNavButton
    to="/admin/reports"
    label="Report Management"
    icon={Shield}
  />
)}

{roleNames.includes("moderator") && (
  <UserNavButton
    to="/admin/reports"
    label="Report Management"
    icon={Shield}
  />
)}

            {isAdmin && (
              <Button asChild variant="ghost" size="sm" className="gap-2 font-bold">
                <Link to="/admin">
                  <Shield className="h-4 w-4" />
                  Admin
                </Link>
              </Button>
            )}

          </nav>

          <div className="hidden xl:flex items-center gap-2">
            {!isAdminStaff && (
              <>
              <div className="flex items-center gap-2 rounded-lg border-2 border-border bg-secondary px-3 py-2">
  <LevelBadge level={level} size="sm" />
</div>

                <div className="flex items-center gap-2 rounded-lg border-2 border-border bg-card px-3 py-2 [box-shadow:var(--shadow-brutal-sm)]">
                  <Coins className="h-4 w-4 text-primary" />
                  <span className="text-sm font-black">
                    {coins.toLocaleString()}
                  </span>
                </div>

                <div className="flex items-center gap-2 rounded-lg border-2 border-border bg-card px-3 py-2 [box-shadow:var(--shadow-brutal-sm)]">
                  <Gem className="h-4 w-4 text-primary" />
                  <span className="text-sm font-black">
                    {gems.toLocaleString()}
                  </span>
                </div>

                {onAddHabit && (
                  <Button
                    type="button"
                    variant="gradient"
                    size="sm"
                    onClick={onAddHabit}
                    className="gap-2 font-bold"
                  >
                    <Plus className="h-4 w-4" />
                    Add Habit
                  </Button>
                )}

                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="gap-2 font-bold"
                  title={userName}
                >
                  <Link to="/profile">
                    <User className="h-4 w-4" />
                    Profile
                  </Link>
                </Button>
              </>
            )}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={openLogoutModal}
              className="gap-2 font-bold"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>

          {!isAdminStaff && (
            <div className="flex flex-wrap items-center gap-2 xl:hidden">
              <Badge variant="outline" className="gap-1 px-3 py-1.5">
                <Coins className="h-3.5 w-3.5" />
                {coins.toLocaleString()}
              </Badge>

              <Badge variant="outline" className="gap-1 px-3 py-1.5">
                <Gem className="h-3.5 w-3.5" />
                {gems.toLocaleString()}
              </Badge>

              <Badge variant="outline" className="px-3 py-1.5">
                Level {level}
              </Badge>


              {onAddHabit && (
                <Button
                  type="button"
                  variant="gradient"
                  size="sm"
                  onClick={onAddHabit}
                  className="gap-2 font-bold"
                >
                  <Plus className="h-4 w-4" />
                  Add Habit
                </Button>
              )}
            </div>
          )}
        </div>
      </header>

      {showLogoutModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-xl border-2 border-border bg-card p-5 [box-shadow:var(--shadow-brutal)]">
            <div className="mb-4">
              <h2 className="font-display text-xl font-black">
                Confirm Logout
              </h2>
              <p className="mt-2 text-sm font-medium text-muted-foreground">
                Are you sure you want to log out of Habit Quest?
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