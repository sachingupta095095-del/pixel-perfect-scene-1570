import { Link } from "@tanstack/react-router";
import {
  Users,
  UserCheck,
  Wallet,
  Clock3,
  Plus,
  ArrowRight,
  CalendarCheck,
  Check,
  BookOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { money, pendingAmount, percentage, today } from "@/lib/classmate/rules";
import type { Workspace } from "@/lib/classmate/data.functions";
export function EducationArt() {
  return (
    <svg className="welcome-art" viewBox="0 0 240 145" aria-hidden="true">
      <path d="M14 126h210" stroke="currentColor" opacity=".2" strokeWidth="2" />
      <rect x="52" y="101" width="121" height="14" rx="3" fill="currentColor" opacity=".2" />
      <rect x="44" y="115" width="138" height="11" rx="3" fill="currentColor" opacity=".45" />
      <path
        d="M66 91V44q28-14 50 0 24-14 51 0v47q-27-11-51 1-26-12-50-1Z"
        fill="var(--card)"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M116 44v48M76 55l27-2m-27 12 27-2m-27 12 27-2m26-18 27-2m-27 12 27-2m-27 12 27-2"
        stroke="currentColor"
        opacity=".4"
        strokeWidth="2"
      />
      <path d="m151 21 34-12 34 12-34 13Z" fill="currentColor" />
      <path d="M165 28v15q21 12 40 0V28" fill="currentColor" opacity=".65" />
      <path d="M218 22v25" stroke="currentColor" strokeWidth="2" />
      <rect x="185" y="92" width="19" height="34" rx="3" fill="currentColor" opacity=".3" />
      <path d="m188 91-4-29 6-1 5 29m0 0 4-37 6 1-5 37" fill="currentColor" opacity=".6" />
      <path d="m32 48 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z" fill="currentColor" opacity=".35" />
      <path d="M36 94v-9m-4 4h8M211 71v-9m-4 4h8" stroke="currentColor" opacity=".5" />
    </svg>
  );
}
export function Dashboard({ data, demo = false }: { data: Workspace; demo?: boolean }) {
  const date = demo ? "2026-12-05" : today();
  const month = date.slice(0, 7);
  const present = data.attendance.filter((a) => a.date === date && a.status === "present").length;
  const absent = data.attendance.filter((a) => a.date === date && a.status === "absent").length;
  const collected = data.fees.reduce((sum, f) => sum + Number(f.amount), 0);
  const monthly = data.fees
    .filter((f) => f.fee_month === month)
    .reduce((sum, f) => sum + Number(f.amount), 0);
  const pending = data.students.reduce(
    (sum, s) =>
      sum +
      pendingAmount(
        Number(s.monthly_fee),
        data.fees
          .filter((f) => f.student_id === s.id && f.fee_month === month)
          .reduce((v, f) => v + Number(f.amount), 0),
      ),
    0,
  );
  const rate = percentage(monthly, monthly + pending);
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(`${date}T12:00:00`);
    d.setDate(d.getDate() - 6 + i);
    const key = d.toLocaleDateString("en-CA");
    const records = data.attendance.filter((a) => a.date === key);
    return {
      label: d.toLocaleDateString("en", { weekday: "short" }),
      value: percentage(records.filter((a) => a.status === "present").length, records.length),
    };
  });
  const points = days.map((d, i) => `${44 + i * 70},${158 - d.value * 1.2}`).join(" ");
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Dashboard</h1>
          <p>A quick look at your tuition class, all in one place.</p>
        </div>
        <Button asChild>
          <Link to="/students">
            <Plus /> Add student
          </Link>
        </Button>
      </div>
      {demo && (
        <div className="demo-notice">
          <span>
            <span className="pill mr-2">DEMO DATA</span> You’re viewing a sample class. Your own
            records start empty.
          </span>
          <Button asChild variant="link" size="sm">
            <Link to="/auth">
              Start your class <ArrowRight />
            </Link>
          </Button>
        </div>
      )}
      <section className="welcome-banner">
        <div>
          <h2>
            Good to see you, {data.profile.full_name.split(" ")[0] || "Teacher"}{" "}
            <span className="text-primary">✦</span>
          </h2>
          <p>
            Here’s how your class is doing today.
            <br />
            Let’s make it another great day of learning.
          </p>
        </div>
        <EducationArt />
      </section>
      <div className="stats-grid">
        {[
          {
            label: "Total students",
            value: data.students.length,
            icon: Users,
            color: "",
            note: `Across ${data.batches.length} batches`,
          },
          {
            label: "Present today",
            value: present,
            icon: UserCheck,
            color: "green",
            note: `${absent} absent · ${Math.max(0, data.students.length - present - absent)} not marked`,
          },
          {
            label: "Fees collected",
            value: money(collected),
            icon: Wallet,
            color: "",
            note: "All recorded payments",
          },
          {
            label: "Pending fees",
            value: money(pending),
            icon: Clock3,
            color: "amber",
            note: "For the current fee month",
          },
        ].map((s) => (
          <article className="stat-card" key={s.label}>
            <div className="stat-top">
              <span>{s.label}</span>
              <span className={`stat-icon ${s.color}`}>
                <s.icon size={18} />
              </span>
            </div>
            <h2>{s.value}</h2>
            <p>{s.note}</p>
          </article>
        ))}
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Attendance overview</h2>
              <p>Your class attendance over the last 7 days</p>
            </div>
            <div className="chart-legend">
              <span>
                <i className="legend-dot" />
                Present %
              </span>
              <span className="badge">Last 7 days</span>
            </div>
          </div>
          <svg
            viewBox="0 0 510 200"
            preserveAspectRatio="none"
            className="chart"
            role="img"
            aria-label="Attendance percentages over the last seven days"
          >
            {[0, 25, 50, 75, 100].map((v) => (
              <g key={v}>
                <line
                  x1="40"
                  x2="478"
                  y1={158 - v * 1.2}
                  y2={158 - v * 1.2}
                  className="chart-grid"
                />
                <text x="5" y={162 - v * 1.2} className="chart-label">
                  {v}%
                </text>
              </g>
            ))}
            <polygon points={`44,158 ${points} 464,158`} className="chart-area" />
            <polyline points={points} className="chart-line" />
            {days.map((d, i) => (
              <g key={i}>
                <circle cx={44 + i * 70} cy={158 - d.value * 1.2} r="3.5" className="chart-point" />
                <text x={44 + i * 70} y="184" textAnchor="middle" className="chart-label">
                  {d.label}
                </text>
              </g>
            ))}
          </svg>
        </section>
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Fee collection</h2>
              <p>
                {new Date(`${month}-01T12:00:00`).toLocaleDateString("en", {
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
            <Button asChild variant="ghost" size="icon" title="View fees">
              <Link to="/fees">
                <ArrowRight size={16} />
              </Link>
            </Button>
          </div>
          <div className="fee-overview">
            <div className="donut">
              <svg viewBox="0 0 160 160">
                <circle cx="80" cy="80" r="64" className="donut-track" />
                <circle
                  cx="80"
                  cy="80"
                  r="64"
                  className="donut-fill"
                  strokeDasharray={`${rate * 4.02} 402`}
                />
              </svg>
              <div className="donut-center">
                <strong>{rate}%</strong>
                <small>Collected</small>
              </div>
            </div>
            <div className="fee-key">
              <div>
                <i className="legend-dot" />
                Collected<strong>{money(monthly)}</strong>
              </div>
              <div>
                <i className="legend-dot absent" />
                Pending<strong>{money(pending)}</strong>
              </div>
            </div>
          </div>
        </section>
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-head">
            <h2>Recent students</h2>
            <Button asChild variant="link" size="sm">
              <Link to="/students">
                View all <ArrowRight />
              </Link>
            </Button>
          </div>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>STUDENT</th>
                  <th>CLASS</th>
                  <th>BATCH</th>
                  <th>JOINED</th>
                </tr>
              </thead>
              <tbody>
                {data.students.slice(0, 4).map((s) => (
                  <tr key={s.id}>
                    <td>
                      <StudentName name={s.full_name} sub={s.subject} />
                    </td>
                    <td>{s.grade}</td>
                    <td>
                      <span className="badge">
                        {data.batches.find((b) => b.id === s.batch_id)?.name ?? "Unassigned"}
                      </span>
                    </td>
                    <td>
                      {new Date(s.admission_date).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!data.students.length && (
              <div className="empty">
                <Users size={28} />
                <h3>Your class starts here</h3>
                <p>Add your first student to get started.</p>
              </div>
            )}
          </div>
        </section>
        <section className="panel">
          <div className="panel-head">
            <h2>Recent payments</h2>
            <Button asChild variant="link" size="sm">
              <Link to="/fees">
                View all <ArrowRight />
              </Link>
            </Button>
          </div>
          {data.fees.slice(0, 4).map((f) => (
            <div className="attention-row" key={f.id}>
              <StudentName
                name={data.students.find((s) => s.id === f.student_id)?.full_name ?? "Student"}
                sub={`${new Date(f.payment_date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })} · ${f.method}`}
              />
              <div className="text-right">
                <strong>{money(Number(f.amount))}</strong>
                <p className="text-success flex items-center gap-1 justify-end">
                  <Check size={11} /> Received
                </p>
              </div>
            </div>
          ))}
          {!data.fees.length && (
            <div className="empty">
              <Wallet size={28} />
              <h3>No payments yet</h3>
              <p>Recorded payments will appear here.</p>
            </div>
          )}
        </section>
      </div>
      <section className="panel mb-6">
        <div className="panel-head">
          <div>
            <h2>A good day starts with a little planning</h2>
            <p>Your everyday class essentials</p>
          </div>
          <BookOpen size={20} className="text-primary" />
        </div>
        <div className="quick-actions">
          <Button variant="outline" asChild>
            <Link to="/attendance">
              <CalendarCheck />
              Mark attendance
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/fees">
              <Wallet />
              Record payment
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/academic">
              <BookOpen />
              Add examination
            </Link>
          </Button>
        </div>
      </section>
    </>
  );
}
export function StudentName({ name, sub }: { name: string; sub?: string }) {
  return (
    <div className="student-cell">
      <span className="avatar small">
        {name
          .split(" ")
          .map((n) => n[0])
          .slice(0, 2)
          .join("")}
      </span>
      <div>
        <strong>{name}</strong>
        {sub && <p>{sub}</p>}
      </div>
    </div>
  );
}
