import { createFileRoute } from "@tanstack/react-router";
import { workspaceOptions } from "@/lib/classmate/queries";
import { WorkspacePage } from "@/components/classmate/workspace";
export const Route = createFileRoute("/_authenticated/attendance")({
  head: () => ({
    meta: [
      { title: "Class attendance | ClassMate" },
      {
        name: "description",
        content: "Record daily attendance and review student attendance history.",
      },
      { property: "og:title", content: "Class attendance | ClassMate" },
      {
        property: "og:description",
        content: "Record daily attendance and review student attendance history.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceOptions()),
  component: () => <WorkspacePage page="attendance" />,
});
