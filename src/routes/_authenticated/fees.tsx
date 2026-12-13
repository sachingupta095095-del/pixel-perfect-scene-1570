import { createFileRoute } from "@tanstack/react-router";
import { workspaceOptions } from "@/lib/classmate/queries";
import { WorkspacePage } from "@/components/classmate/workspace";
export const Route = createFileRoute("/_authenticated/fees")({
  head: () => ({
    meta: [
      { title: "Tuition fees | ClassMate" },
      {
        name: "description",
        content: "Record manual fee payments, review pending fees and print receipts.",
      },
      { property: "og:title", content: "Tuition fees | ClassMate" },
      {
        property: "og:description",
        content: "Record manual fee payments, review pending fees and print receipts.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceOptions()),
  component: () => <WorkspacePage page="fees" />,
});
