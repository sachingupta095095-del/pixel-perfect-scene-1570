import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Brand } from "@/components/classmate/shell";
import { formText } from "@/components/classmate/shared";
export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset your password | ClassMate" },
      {
        name: "description",
        content: "Securely set a new password for your ClassMate teacher account.",
      },
      { property: "og:title", content: "Reset your password | ClassMate" },
      { property: "og:description", content: "Recover access to your private tuition workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Reset,
});
function Reset() {
  const [valid, setValid] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    setValid(
      new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery" ||
        new URLSearchParams(window.location.search).get("type") === "recovery",
    );
  }, []);
  return (
    <div className="auth-page">
      <div className="auth-wrap">
        <Brand />
        <section className="auth-card">
          <h1>Set a new password</h1>
          <p>
            {valid
              ? "Choose a secure password for your teacher account."
              : "Open the reset link from your email to continue."}
          </p>
          {valid && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                const password = formText(f, "password");
                if (password !== formText(f, "confirm")) {
                  setMessage("Passwords do not match.");
                  return;
                }
                setBusy(true);
                const { error } = await supabase.auth.updateUser({ password });
                setBusy(false);
                if (error) setMessage(error.message);
                else await navigate({ to: "/dashboard" });
              }}
            >
              <label>
                New password
                <input
                  name="password"
                  type="password"
                  minLength={8}
                  autoComplete="new-password"
                  required
                />
              </label>
              <label>
                Confirm new password
                <input
                  name="confirm"
                  type="password"
                  minLength={8}
                  autoComplete="new-password"
                  required
                />
              </label>
              {message && (
                <div className="error-message" role="alert">
                  {message}
                </div>
              )}
              <Button type="submit" disabled={busy}>
                Update password
              </Button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
