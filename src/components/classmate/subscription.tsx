import { Check, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { plans, money } from "@/lib/classmate/rules";
import type { Workspace } from "@/lib/classmate/data.functions";
import { Heading } from "./shared";
export function Subscription({ data }: { data: Workspace }) {
  return (
    <>
      <Heading
        title="Subscription"
        description="A simple plan for every stage of your teaching journey."
      />
      <div className="demo-notice mb-6">
        <span>
          Current plan: <strong>{data.profile.plan_id.toUpperCase()}</strong> ·{" "}
          {data.students.length} students
        </span>
        <span className="badge">No online billing</span>
      </div>
      <div className="plans mb-6">
        {plans.map((p) => (
          <article className={`panel plan ${p.id === "starter" ? "featured" : ""}`} key={p.id}>
            <span className="stat-icon">
              <Crown size={19} />
            </span>
            <h2>{p.name}</h2>
            <p className="text-muted-foreground text-xs">
              {p.id === "free"
                ? "For your first few students"
                : p.id === "starter"
                  ? "For a growing tuition class"
                  : "For your next chapter"}
            </p>
            <div className="plan-price">
              {money(p.price)}
              <small> / month</small>
            </div>
            <ul>
              {p.features.map((f) => (
                <li key={f}>
                  <Check size={17} />
                  {f}
                </li>
              ))}
            </ul>
            <Button
              variant={p.id === data.profile.plan_id ? "secondary" : "outline"}
              className="w-full"
              disabled
            >
              {p.id === data.profile.plan_id ? "Your current plan" : "Not available yet"}
            </Button>
          </article>
        ))}
      </div>
      <p className="text-muted-foreground text-xs mb-8 leading-relaxed">
        Paid subscriptions are not activated in this MVP, and no payments are processed. Free
        accounts support up to 10 students. Starter supports 20; the Pro limit will be confirmed
        before paid plans become available.
      </p>
    </>
  );
}
