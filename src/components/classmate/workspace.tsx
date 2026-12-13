import { useSuspenseQuery } from "@tanstack/react-query";
import { workspaceOptions } from "@/lib/classmate/queries";
import { AppShell } from "./shell";
import { Dashboard } from "./dashboard";
import { Students } from "./students";
import { Attendance } from "./attendance";
import { Fees } from "./fees";
import { Academic } from "./academic";
import { Reports } from "./reports";
import { Settings } from "./settings";
import { Subscription } from "./subscription";
const pages = {
  dashboard: Dashboard,
  students: Students,
  attendance: Attendance,
  fees: Fees,
  academic: Academic,
  reports: Reports,
  settings: Settings,
  subscription: Subscription,
};
export function WorkspacePage({ page }: { page: keyof typeof pages }) {
  const { data } = useSuspenseQuery(workspaceOptions());
  const Content = pages[page];
  return (
    <AppShell name={data.profile.full_name || "Teacher"} className={data.profile.class_name}>
      <Content data={data} />
    </AppShell>
  );
}
