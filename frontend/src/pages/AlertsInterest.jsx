import React from "react";
import Layout from "../components/Layout";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { submitAlertInterest } from "../lib/api";
import { toast } from "sonner";
import { Bell, Mail } from "lucide-react";

export default function AlertsInterest() {
  const [email, setEmail] = React.useState("");
  const [company, setCompany] = React.useState("");
  const [role, setRole] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [done, setDone] = React.useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!email) return;
    setSubmitting(true);
    try {
      await submitAlertInterest({ email, company, role });
      setDone(true);
      toast.success("You're on the list!");
    } catch (err) {
      toast.error("Could not save. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-16">
        <div className="text-center mb-8">
          <div className="w-12 h-12 mx-auto rounded-xl bg-gradient-to-br from-[#2F80ED] to-[#56CCF2] inline-flex items-center justify-center text-white mb-4">
            <Bell className="w-6 h-6" />
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#102A43]">
            Get tender alerts.
          </h1>
          <p className="mt-3 text-[#627D98]">
            Be the first to know when our email-alert subscriptions launch. We'll only
            email you when alerts are live.
          </p>
        </div>

        {done ? (
          <div
            className="surface-card p-10 text-center"
            data-testid="waitlist-success"
          >
            <Mail className="w-8 h-8 text-emerald-500 mx-auto mb-3" />
            <h3 className="font-display text-xl font-semibold text-[#102A43]">
              You're on the list.
            </h3>
            <p className="text-[#627D98] mt-2">
              We'll be in touch when alerts launch. Until then, explore the tender feed.
            </p>
          </div>
        ) : (
          <form onSubmit={submit} className="surface-card p-8 space-y-4">
            <div>
              <label className="data-label">Work email *</label>
              <Input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 h-11 border-[#D9EAF7]"
                data-testid="alerts-email-input"
              />
            </div>
            <div>
              <label className="data-label">Company</label>
              <Input
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="mt-1.5 h-11 border-[#D9EAF7]"
                data-testid="alerts-company-input"
              />
            </div>
            <div>
              <label className="data-label">Role</label>
              <Input
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Developer, EPC, Consultant, Analyst"
                className="mt-1.5 h-11 border-[#D9EAF7]"
                data-testid="alerts-role-input"
              />
            </div>
            <Button
              type="submit"
              disabled={submitting}
              className="w-full h-11 bg-[#2F80ED] hover:bg-[#1E60B8] text-white font-semibold"
              data-testid="alerts-submit-btn"
            >
              {submitting ? "Saving..." : "Notify me"}
            </Button>
            <p className="text-xs text-[#627D98] text-center">
              No spam. One-click unsubscribe.
            </p>
          </form>
        )}
      </div>
    </Layout>
  );
}
