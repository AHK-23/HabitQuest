import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";
import type { AuthUser } from "@/types";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: string[];
  userOnly?: boolean;
}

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

  const rawRoles = (user as any).roles;

  if (Array.isArray(rawRoles) && rawRoles.length > 0) {
    const firstRole = rawRoles[0];

    if (typeof firstRole === "string") {
      return firstRole;
    }

    return firstRole?.name || "";
  }

  return "";
}

export default function ProtectedRoute({
  children,
  allowedRoles,
  userOnly = false,
}: ProtectedRouteProps) {
  const token = localStorage.getItem("habitquest_token");
  const user = getStoredUser();

  if (!token || !user) {
    return <Navigate to="/auth" replace />;
  }

  const userRole = getUserRole(user);

  if (user.status === "banned") {
    return <Navigate to="/ban-appeal" replace />;
  }

  const isAdminStaff = userRole === "admin" || userRole === "super_admin";
  const isModerator = userRole === "moderator";

  /*
    userOnly pages are normal user-side pages.
    Moderators should still access normal user pages.
    Only admin/super_admin should be redirected away from user side.
  */
  if (userOnly && isAdminStaff) {
    return <Navigate to="/admin" replace />;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    if (!allowedRoles.includes(userRole)) {
      if (isAdminStaff) {
        return <Navigate to="/admin" replace />;
      }

      if (isModerator) {
        return <Navigate to="/" replace />;
      }

      return <Navigate to="/" replace />;
    }
  }

  return <>{children}</>;
}