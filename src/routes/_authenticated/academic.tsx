import { createFileRoute } from "@tanstack/react-router";
import { workspaceOptions } from "@/lib/classmate/queries";
import { WorkspacePage } from "@/components/classmate/workspace";
export const Route = createFileRoute("/_authenticated/academic")({
  head: () => ({
    meta: [
      { title: "Academic performance | ClassMate" },
      {
        name: "description",
        content: "Manage examinations, enter marks and review student progress.",
      },
      { property: "og:title", content: "Academic performance | ClassMate" },
      {
        property: "og:description",
        content: "Manage examinations, enter marks and review student progress.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceOptions()),
  component: () => <WorkspacePage page="academic" />,
});
