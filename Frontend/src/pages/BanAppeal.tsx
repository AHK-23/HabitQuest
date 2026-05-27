import { useState } from "react";
import { Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { submitBanAppeal } from "@/api/authApi";

export default function BanAppeal() {
  const [email, setEmail] = useState("");
const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!reason.trim()) {
      alert("Please write your appeal reason.");
      return;
    }

    setIsSubmitting(true);

    try {
     await submitBanAppeal({
  email,
  appeal_reason: reason,
});

      alert("Your ban appeal has been submitted for review.");
      setReason("");
    } catch (error) {
      console.error("Failed to submit ban appeal:", error);
      alert("Failed to submit appeal. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center relative overflow-hidden">
      <div className="fixed top-10 left-10 w-32 h-32 bg-secondary rounded-xl border-2 border-border rotate-12 [box-shadow:var(--shadow-brutal)]" />
      <div className="fixed bottom-20 right-10 w-24 h-24 bg-accent rounded-xl border-2 border-border -rotate-6 [box-shadow:var(--shadow-brutal)]" />

      <div className="relative w-full max-w-lg px-4 animate-fade-in">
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
            Your account is currently banned. You can submit an appeal below.
          </p>
        </div>

        <div className="glass-card p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reason" className="font-bold">
                Appeal Reason
              </Label>

              <Textarea
                id="reason"
                placeholder="Explain why your account should be reviewed..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
                disabled={isSubmitting}
                className="min-h-32"
              />
            </div>

            <Button
              type="submit"
              variant="gradient"
              className="w-full h-11 text-base"
              disabled={!reason.trim() || isSubmitting}
            >
              {isSubmitting ? "Submitting..." : "Submit Appeal"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}