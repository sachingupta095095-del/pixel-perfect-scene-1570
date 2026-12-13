import { createFileRoute } from "@tanstack/react-router";
import { workspaceOptions } from "@/lib/classmate/queries";
import { WorkspacePage } from "@/components/classmate/workspace";
export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({
    meta: [
      { title: "Teacher settings | ClassMate" },
      {
        name: "description",
        content: "Manage your teacher profile, tuition class, batches and password.",
      },
      { property: "og:title", content: "Teacher settings | ClassMate" },
      {
        property: "og:description",
        content: "Manage your teacher profile, tuition class, batches and password.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceOptions()),
  component: () => <WorkspacePage page="settings" />,
});
