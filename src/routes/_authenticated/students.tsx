import { createFileRoute } from "@tanstack/react-router";
import { workspaceOptions } from "@/lib/classmate/queries";
import { WorkspacePage } from "@/components/classmate/workspace";
export const Route = createFileRoute("/_authenticated/students")({
  head: () => ({
    meta: [
      { title: "Student management | ClassMate" },
      {
        name: "description",
        content: "Manage student details, class batches and monthly tuition fees.",
      },
      { property: "og:title", content: "Student management | ClassMate" },
      {
        property: "og:description",
        content: "Manage student details, class batches and monthly tuition fees.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceOptions()),
  component: () => <WorkspacePage page="students" />,
});
