import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SocialSignIn } from "@/components/classmate/social-sign-in";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Brand } from "@/components/classmate/shell";
import { formText } from "@/components/classmate/shared";
export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Teacher sign in | ClassMate" },
      {
        name: "description",
        content: "Sign in or create a teacher account for your private ClassMate workspace.",
      },
      { property: "og:title", content: "Teacher sign in | ClassMate" },
      { property: "og:description", content: "Your class records, safely in one place." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Auth,
});
function Auth() {
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => {
      if (data.user) void navigate({ to: "/dashboard", replace: true });
    });
  }, [navigate]);
  return (
    <div className="auth-page">
      <div className="auth-wrap">
        <Brand />
        <section className="auth-card">
          <h1>
            {mode === "register"
              ? "Start your class"
              : mode === "forgot"
                ? "Reset your password"
                : "Welcome back"}
          </h1>
          <p>
            {mode === "register"
              ? "A little less admin, a lot more teaching."
              : mode === "forgot"
                ? "We’ll send a password reset link to your email."
                : "Your students, your records, your workspace."}
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setMessage("");
              setBusy(true);
              const f = new FormData(e.currentTarget);
              try {
                const email = formText(f, "email");
                if (mode === "forgot") {
                  const { error } = await supabase.auth.resetPasswordForEmail(email, {
                    redirectTo: window.location.origin + "/reset-password",
                  });
                  if (error) throw error;
                  setMessage("Check your email for a password reset link.");
                } else if (mode === "register") {
                  const { error } = await supabase.auth.signUp({
                    email,
                    password: formText(f, "password"),
                    options: {
                      emailRedirectTo: window.location.origin + "/auth",
                      data: { full_name: formText(f, "full_name") },
                    },
                  });
                  if (error) throw error;
                  setMessage("Check your email to confirm your account, then sign in.");
                } else {
                  const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password: formText(f, "password"),
                  });
                  if (error) throw error;
                  await navigate({ to: "/dashboard" });
                }
              } catch (e) {
                setMessage(e instanceof Error ? e.message : "Unable to sign in. Please try again.");
              } finally {
                setBusy(false);
              }
            }}
          >
            {mode === "register" && (
              <label>
                Your full name
                <input name="full_name" autoComplete="name" required maxLength={120} />
              </label>
            )}
            <label>
              Email address
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@example.com"
              />
            </label>
            {mode !== "forgot" && (
              <label>
                Password
                <input
                  name="password"
                  type="password"
                  minLength={8}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  required
                />
              </label>
            )}
            {message && (
              <div className="success-message" role="status">
                {message}
              </div>
            )}
            <Button type="submit" size="lg" disabled={busy}>
              {busy
                ? "Please wait…"
                : mode === "register"
                  ? "Create teacher account"
                  : mode === "forgot"
                    ? "Send reset link"
                    : "Sign in"}
            </Button>
          </form>
          {mode !== "forgot" && (
            <SocialSignIn
              busy={busy}
              onStart={() => {
                setBusy(true);
                setMessage("");
              }}
              onEnd={() => setBusy(false)}
              onError={setMessage}
              onSuccess={() => {
                void navigate({ to: "/dashboard" });
              }}
            />
          )}
          {mode === "login" && (
            <Button
              variant="link"
              className="mt-3 w-full"
              onClick={() => {
                setMode("forgot");
                setMessage("");
              }}
            >
              Forgot password?
            </Button>
          )}
          <div className="auth-switch">
            <Button
              variant="link"
              onClick={() => {
                setMode(mode === "login" ? "register" : "login");
                setMessage("");
              }}
            >
              {mode === "login"
                ? "New to ClassMate? Create an account"
                : "Already have an account? Sign in"}
            </Button>
          </div>
        </section>
        <Button asChild variant="link" className="w-full mt-4">
          <Link to="/">Explore the demo class</Link>
        </Button>
      </div>
    </div>
  );
}
