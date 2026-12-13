import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/components/classmate/shell";
import { Dashboard } from "@/components/classmate/dashboard";
import { demo } from "@/lib/classmate/demo";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ClassMate | Your tuition class, together" },
      {
        name: "description",
        content:
          "Manage students, attendance, fees and academic progress in your ClassMate tuition workspace.",
      },
      { property: "og:title", content: "ClassMate | Your tuition class, together" },
      {
        property: "og:description",
        content: "A simpler workspace for tuition teachers. Explore a clearly labeled demo class.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});
function Index() {
  const navigate = useNavigate();
  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => {
      if (data.user) void navigate({ to: "/dashboard", replace: true });
    });
  }, [navigate]);
  return (
    <AppShell name={demo.profile.full_name} className={demo.profile.class_name} demo>
      <Dashboard data={demo} demo />
    </AppShell>
  );
}
