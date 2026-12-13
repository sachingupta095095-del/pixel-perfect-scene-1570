import { createFileRoute } from "@tanstack/react-router";
import { workspaceOptions } from "@/lib/classmate/queries";
import { WorkspacePage } from "@/components/classmate/workspace";
export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Your class dashboard | ClassMate" },
      {
        name: "description",
        content: "View student counts, attendance, fee collection and recent activity.",
      },
      { property: "og:title", content: "Your class dashboard | ClassMate" },
      {
        property: "og:description",
        content: "View student counts, attendance, fee collection and recent activity.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceOptions()),
  component: () => <WorkspacePage page="dashboard" />,
});
