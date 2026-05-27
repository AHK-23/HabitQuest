import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  Eye,
  EyeOff,
  Flame,
  Lock,
  Mail,
  Send,
  ShieldAlert,
  User,
  CheckCircle2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import {
  getBlockedLoginResponse,
  forgotPasswordDemo,
  loginUser,
  registerUser,
  submitBanAppeal,
  type BlockedLoginResponse,
} from "@/api/authApi";

type AuthModal =
  | {
      type: "error";
      title: string;
      message: string;
    }
  | {
      type: "blocked";
      data: BlockedLoginResponse;
    }
  | {
      type: "appeal_success";
      title: string;
      message: string;
    }
  | null;

export default function Auth() {
  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmittingAppeal, setIsSubmittingAppeal] = useState(false);
  const [modal, setModal] = useState<AuthModal>(null);
  const [appealReason, setAppealReason] = useState("");
  const [showForgotModal, setShowForgotModal] = useState(false);
const [forgotEmail, setForgotEmail] = useState("");
const [forgotMessage, setForgotMessage] = useState("");
const [forgotError, setForgotError] = useState("");
const [isCheckingForgotPassword, setIsCheckingForgotPassword] = useState(false);
const [showForgotAppealButton, setShowForgotAppealButton] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

function openForgotPasswordModal() {
  setForgotEmail(form.email || "");
  setForgotMessage("");
  setForgotError("");
  setShowForgotAppealButton(false);
  setShowForgotModal(true);
}

function closeForgotPasswordModal() {
  setShowForgotModal(false);
  setForgotEmail("");
  setForgotMessage("");
  setForgotError("");
  setShowForgotAppealButton(false);
}

async function handleForgotPasswordConfirm() {
  const email = forgotEmail.trim();

  if (!email) {
    setForgotError("Please enter your email address.");
    return;
  }

  if (!email.includes("@") || !email.includes(".")) {
    setForgotError("Please enter a valid email address.");
    return;
  }

  setIsCheckingForgotPassword(true);
  setForgotError("");
  setForgotMessage("");
  setShowForgotAppealButton(false);

  try {
    const result = await forgotPasswordDemo(email);

    setForgotMessage(result.message);
    setShowForgotAppealButton(false);
  } catch (error: any) {
    const status = error?.response?.data?.status;
    const message =
      error?.response?.data?.message ||
      "Unable to process forgot password request.";

    if (status === "banned" || status === "suspended") {
      setForgotError(message);
      setShowForgotAppealButton(true);
      return;
    }

    setForgotError(message);
  } finally {
    setIsCheckingForgotPassword(false);
  }
}

  function closeModal() {
    if (isSubmittingAppeal) return;

    setModal(null);
    setAppealReason("");
  }

  function getRole(data: any) {
    const rawRoles = data?.user?.roles;

    return (
      data?.user?.role ||
      (Array.isArray(rawRoles)
        ? typeof rawRoles[0] === "string"
          ? rawRoles[0]
          : rawRoles[0]?.name
        : rawRoles) ||
      "user"
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!isLogin && !form.name.trim()) {
      setModal({
        type: "error",
        title: "Missing Name",
        message: "Please enter your full name.",
      });
      return;
    }

    setIsLoading(true);
    setModal(null);

    try {
      if (isLogin) {
        const data = await loginUser({
          email: form.email,
          password: form.password,
        });

        localStorage.setItem("habitquest_token", data.token);
        localStorage.setItem("habitquest_user", JSON.stringify(data.user));

        const userRole = getRole(data);

if (["admin", "super_admin"].includes(userRole)) {
  navigate("/admin");
  return;
}

navigate("/");
        return;
      }

      const data = await registerUser({
        name: form.name.trim(),
        email: form.email,
        password: form.password,
        password_confirmation: form.password,
      });

      localStorage.setItem("habitquest_token", data.token);
      localStorage.setItem("habitquest_user", JSON.stringify(data.user));

      navigate("/");
    } catch (error: any) {
      console.error("Auth error:", error);

      const blockedResponse = getBlockedLoginResponse(error);

      if (blockedResponse) {
        setModal({
          type: "blocked",
          data: blockedResponse,
        });
        return;
      }

      setModal({
        type: "error",
        title: isLogin ? "Login Failed" : "Register Failed",
        message:
          error?.response?.data?.message ||
          error?.response?.data?.errors?.email?.[0] ||
          "Login/Register failed. Please check your email and password.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSubmitAppeal(blockedData: BlockedLoginResponse) {
    if (!appealReason.trim() || appealReason.trim().length < 10) {
      setModal({
        type: "error",
        title: "Appeal Reason Required",
        message: "Please write at least 10 characters for your appeal reason.",
      });
      return;
    }

    setIsSubmittingAppeal(true);

    try {
      const result = await submitBanAppeal({
        email: blockedData.user.email,
        appeal_reason: appealReason.trim(),
      });

      setModal({
        type: "appeal_success",
        title: "Appeal Submitted",
        message:
          result.message ||
          "Appeal submitted successfully. Please wait for admin review.",
      });

      setAppealReason("");
    } catch (error: any) {
      console.error("Appeal submit failed:", error);

      setModal({
        type: "error",
        title: "Appeal Failed",
        message:
          error?.response?.data?.message ||
          error?.response?.data?.errors?.appeal?.[0] ||
          error?.response?.data?.errors?.appeal_reason?.[0] ||
          "Failed to submit appeal.",
      });
    } finally {
      setIsSubmittingAppeal(false);
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center relative overflow-hidden">
      <div className="fixed top-10 left-10 w-32 h-32 bg-secondary rounded-xl border-2 border-border rotate-12 [box-shadow:var(--shadow-brutal)]" />
      <div className="fixed bottom-20 right-10 w-24 h-24 bg-accent rounded-xl border-2 border-border -rotate-6 [box-shadow:var(--shadow-brutal)]" />
      <div className="fixed top-1/3 right-1/4 w-16 h-16 bg-streak rounded-lg border-2 border-border rotate-45 [box-shadow:var(--shadow-brutal-sm)]" />

      <div className="relative w-full max-w-md px-4 animate-fade-in">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-12 h-12 rounded-xl border-2 border-border bg-primary flex items-center justify-center [box-shadow:var(--shadow-brutal-sm)]">
              <Flame className="w-7 h-7 text-primary-foreground" />
            </div>

            <h1 className="font-display text-3xl font-bold text-primary">
              Habit Quest
            </h1>
          </div>

          <p className="text-muted-foreground font-medium">
            {isLogin
              ? "Welcome back, adventurer!"
              : "Begin your quest to build better habits"}
          </p>
        </div>

        <div className="glass-card auth-card p-8">
          <div className="flex rounded-lg border-2 border-border bg-muted p-1 mb-6">
            <button
              type="button"
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-bold transition-all ${
                isLogin
                  ? "bg-primary text-primary-foreground [box-shadow:var(--shadow-brutal-sm)]"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Log In
            </button>

            <button
              type="button"
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-bold transition-all ${
                !isLogin
                  ? "bg-primary text-primary-foreground [box-shadow:var(--shadow-brutal-sm)]"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-2 animate-fade-in">
                <Label htmlFor="name" className="font-bold">
                  Full Name
                </Label>

                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />

                  <Input
                    id="name"
                    placeholder="Enter your name"
                    value={form.name}
                    onChange={(e) =>
                      setForm({ ...form, name: e.target.value })
                    }
                    className="pl-10"
                    required={!isLogin}
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email" className="font-bold">
                Email
              </Label>

              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />

                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="font-bold">
                Password
              </Label>

              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />

                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  className="pl-10 pr-10"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
{isLogin && (
  <div className="flex justify-end">
    <button
      type="button"
      onClick={openForgotPasswordModal}
      className="text-sm text-primary hover:underline font-bold"
    >
      Forgot password?
    </button>
  </div>
)}

            <Button
              type="submit"
              variant="gradient"
              className="w-full h-11 text-base"
              disabled={isLoading}
            >
              {isLoading
                ? "Please wait..."
                : isLogin
                ? "Log In"
                : "Create Account"}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            {isLogin ? "Don't have an account? " : "Already have an account? "}

            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="text-primary hover:underline font-bold"
            >
              {isLogin ? "Sign Up" : "Log In"}
            </button>
          </div>
        </div>
      </div>

      {modal?.type === "error" && (
        <ModalShell title={modal.title}>
          <div className="rounded-xl border-2 border-destructive bg-destructive/10 p-4">
            <p className="font-bold text-destructive flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              {modal.message}
            </p>
          </div>

          <div className="flex justify-end">
            <Button type="button" variant="outline" onClick={closeModal}>
              Close
            </Button>
          </div>
        </ModalShell>
      )}

      {modal?.type === "appeal_success" && (
        <ModalShell title={modal.title}>
          <div className="rounded-xl border-2 border-success bg-success/10 p-4">
            <p className="font-bold text-success">{modal.message}</p>
          </div>

          <div className="flex justify-end">
            <Button type="button" variant="outline" onClick={closeModal}>
              Close
            </Button>
          </div>
        </ModalShell>
      )}

      {modal?.type === "blocked" && (
        <ModalShell
          title={
            modal.data.block_type === "banned"
              ? "Account Banned"
              : "Account Suspended"
          }
        >
          <div className="rounded-xl border-2 border-destructive bg-destructive/10 p-4">
            <p className="font-bold text-destructive flex items-center gap-2">
              <ShieldAlert className="w-5 h-5" />
              {modal.data.message}
            </p>

            {modal.data.user.moderation_reason && (
              <p className="text-sm font-medium text-muted-foreground mt-2">
                Reason: {modal.data.user.moderation_reason}
              </p>
            )}

            {modal.data.user.suspended_until && (
              <p className="text-sm font-medium text-muted-foreground mt-1">
                Suspended until: {modal.data.user.suspended_until}
              </p>
            )}
          </div>

          {modal.data.appeal.status === "pending" && (
            <div className="rounded-xl border-2 border-warning bg-warning/10 p-4">
              <p className="font-bold text-warning-foreground">
                {modal.data.appeal.message}
              </p>
            </div>
          )}

          {modal.data.appeal.can_submit && (
            <div className="space-y-3">
              <Label className="font-bold">Appeal Reason</Label>

              <Textarea
                value={appealReason}
                onChange={(event) => setAppealReason(event.target.value)}
                placeholder="Explain why your account should be reviewed..."
                className="min-h-28"
              />

              <p className="text-xs font-bold text-muted-foreground">
                You can submit one appeal while waiting for admin review.
              </p>
            </div>
          )}

          {!modal.data.appeal.can_submit &&
            modal.data.appeal.status !== "pending" && (
              <div className="rounded-xl border-2 border-border bg-secondary p-4">
                <p className="font-bold">{modal.data.appeal.message}</p>
              </div>
            )}

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={closeModal}>
              Close
            </Button>

            {modal.data.appeal.can_submit && (
              <Button
                type="button"
                variant="gradient"
                disabled={isSubmittingAppeal}
                onClick={() => handleSubmitAppeal(modal.data)}
              >
                <Send className="w-4 h-4 mr-1" />
                {isSubmittingAppeal ? "Submitting..." : "Submit Appeal"}
              </Button>
            )}
          </div>
        </ModalShell>
      )}
      {showForgotModal && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
    <div className="w-full max-w-md rounded-xl border-2 border-border bg-card p-6 [box-shadow:var(--shadow-brutal)]">
      <div className="mb-5">
        <h2 className="font-display text-2xl font-bold flex items-center gap-2">
          <Lock className="w-5 h-5 text-primary" />
          Forgot Password
        </h2>

        <p className="text-sm text-muted-foreground font-medium mt-2">
          Enter your email address and HabitQuest will send you a password reset
          link.
        </p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-bold">Email Address</label>

          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />

            <Input
              type="email"
              value={forgotEmail}
              onChange={(event) => {
                setForgotEmail(event.target.value);
                setForgotError("");
                setForgotMessage("");
              }}
              placeholder="you@example.com"
              className="pl-10"
            />
          </div>
        </div>

        {forgotError && (
          <div className="rounded-xl border-2 border-destructive bg-destructive/10 p-3">
            <p className="text-sm font-bold text-destructive">
              {forgotError}
            </p>
          </div>
        )}

        {forgotMessage && (
          <div className="rounded-xl border-2 border-success bg-success/10 p-3">
            <p className="text-sm font-bold text-success flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              {forgotMessage}
            </p>
          </div>
        )}

        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={closeForgotPasswordModal}
            disabled={isCheckingForgotPassword}
          >
            {forgotMessage ? "Close" : "Cancel"}
          </Button>

  {showForgotAppealButton && (
    <Button
      type="button"
      variant="gradient"
      onClick={() => {
        localStorage.setItem("habitquest_appeal_email", forgotEmail.trim());
        navigate("/ban-appeal");
      }}
    >
      Submit Ban Appeal
    </Button>
  )}

  {!forgotMessage && !showForgotAppealButton && (
    <Button
      type="button"
      variant="gradient"
      onClick={handleForgotPasswordConfirm}
      disabled={isCheckingForgotPassword}
    >
      <Send className="w-4 h-4 mr-1" />
      {isCheckingForgotPassword ? "Checking..." : "Confirm"}
    </Button>
  )}
</div>
      </div>
    </div>
  </div>
)}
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
      <Card className="w-full max-w-lg border-2 border-border bg-card [box-shadow:var(--shadow-brutal)]">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">{children}</CardContent>
      </Card>
      
    </div>
  );
}