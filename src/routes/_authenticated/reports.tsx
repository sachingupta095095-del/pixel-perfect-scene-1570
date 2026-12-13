import { createFileRoute } from "@tanstack/react-router";
import { workspaceOptions } from "@/lib/classmate/queries";
import { WorkspacePage } from "@/components/classmate/workspace";
export const Route = createFileRoute("/_authenticated/reports")({
  head: () => ({
    meta: [
      { title: "Class reports | ClassMate" },
      {
        name: "description",
        content: "Print class records and export attendance, fees and academic reports.",
      },
      { property: "og:title", content: "Class reports | ClassMate" },
      {
        property: "og:description",
        content: "Print class records and export attendance, fees and academic reports.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceOptions()),
  component: () => <WorkspacePage page="reports" />,
});
