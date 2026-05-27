import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { submitModeratorApplication } from "@/api/authApi";
import type { AuthUser } from "@/types";

export default function ApplyModerator() {
  const storedUser = localStorage.getItem("habitquest_user");
  const authUser: AuthUser | null = storedUser ? JSON.parse(storedUser) : null;

  const roleNames = authUser?.roles?.map((role) => role.name) || [];
  const isModerator = roleNames.includes("moderator");

  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedMessage, setSubmittedMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!reason.trim()) {
      alert("Please explain why you want to become a moderator.");
      return;
    }

    setIsSubmitting(true);
    setSubmittedMessage("");

    try {
      await submitModeratorApplication({
        reason: reason.trim(),
      });

      setReason("");
      setSubmittedMessage(
        "Your moderator application has been submitted. Admin will review it soon."
      );
    } catch (error) {
      console.error("Failed to submit moderator application:", error);
      alert("Failed to submit application. You may already have a pending request.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header
        userName={authUser?.name || "Player"}
        level={authUser?.profile?.current_level || 1}
        streak={0}
      />

      <main className="container px-4 py-8">
        <section className="mb-8 animate-fade-in">
          <h1 className="font-display text-3xl md:text-4xl font-bold">
            Apply for Moderator
          </h1>

          <p className="text-muted-foreground mt-2 font-medium">
            Apply to help keep the HabitQuest community safe, useful, and respectful.
          </p>
        </section>

        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5" />
              Moderator Application
            </CardTitle>
          </CardHeader>

          <CardContent>
            {isModerator ? (
              <div className="space-y-3">
                <Badge variant="outline">Moderator</Badge>
                <p className="text-muted-foreground font-medium">
                  You are already a moderator.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="font-bold">
                    Why do you want to become a moderator?
                  </label>

                  <Textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Explain your reason, experience, and how you will help the community..."
                    className="min-h-36"
                    disabled={isSubmitting}
                  />
                </div>

                {submittedMessage && (
                  <p className="text-sm font-bold text-success">
                    {submittedMessage}
                  </p>
                )}

                <Button
                  type="submit"
                  variant="gradient"
                  disabled={isSubmitting || !reason.trim()}
                >
                  {isSubmitting ? "Submitting..." : "Submit Application"}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}