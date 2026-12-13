import { createFileRoute } from "@tanstack/react-router";
import { workspaceOptions } from "@/lib/classmate/queries";
import { WorkspacePage } from "@/components/classmate/workspace";
export const Route = createFileRoute("/_authenticated/subscription")({
  head: () => ({
    meta: [
      { title: "Subscription plans | ClassMate" },
      {
        name: "description",
        content: "Compare the Free, Starter and Pro plans for your tuition class.",
      },
      { property: "og:title", content: "Subscription plans | ClassMate" },
      {
        property: "og:description",
        content: "Compare the Free, Starter and Pro plans for your tuition class.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceOptions()),
  component: () => <WorkspacePage page="subscription" />,
});
