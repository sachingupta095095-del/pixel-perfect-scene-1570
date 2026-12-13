import { useState } from "react";
import { Printer, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Workspace } from "@/lib/classmate/data.functions";
import { today, percentage, pendingAmount } from "@/lib/classmate/rules";
import { Heading, Empty, exportCsv } from "./shared";
export function Reports({ data }: { data: Workspace }) {
  const [type, setType] = useState("students");
  const [month, setMonth] = useState(today().slice(0, 7));
  let header: string[] = [];
  let rows: (string | number)[][] = [];
  const name = (id: string) => data.students.find((s) => s.id === id)?.full_name ?? "Student";
  if (type === "students") {
    header = [
      "Student ID",
      "Full name",
      "Guardian",
      "Contact",
      "Class",
      "Subject",
      "Batch",
      "Monthly fee",
    ];
    rows = data.students.map((s) => [
      s.id.slice(0, 8),
      s.full_name,
      s.guardian_name,
      s.contact,
      s.grade,
      s.subject,
      data.batches.find((b) => b.id === s.batch_id)?.name ?? "Unassigned",
      Number(s.monthly_fee),
    ]);
  }
  if (type === "attendance") {
    header = ["Student", "Present", "Absent", "Recorded days", "Attendance %"];
    rows = data.students.map((s) => {
      const a = data.attendance.filter((a) => a.student_id === s.id && a.date.startsWith(month));
      const p = a.filter((a) => a.status === "present").length;
      return [s.full_name, p, a.length - p, a.length, percentage(p, a.length)];
    });
  }
  if (type === "fees") {
    header = ["Student", "Amount (₹)", "Payment date", "Fee month", "Method"];
    rows = data.fees
      .filter((f) => f.fee_month === month)
      .map((f) => [name(f.student_id), Number(f.amount), f.payment_date, f.fee_month, f.method]);
  }
  if (type === "pending") {
    header = ["Student", "Monthly fee (₹)", "Paid (₹)", "Pending (₹)"];
    rows = data.students
      .map((s) => {
        const paid = data.fees
          .filter((f) => f.student_id === s.id && f.fee_month === month)
          .reduce((v, f) => v + Number(f.amount), 0);
        return [
          s.full_name,
          Number(s.monthly_fee),
          paid,
          pendingAmount(Number(s.monthly_fee), paid),
        ];
      })
      .filter((r) => Number(r[3]) > 0);
  }
  if (type === "performance") {
    header = ["Student", "Examination", "Date", "Marks", "Total", "Percentage"];
    rows = data.marks.map((m) => {
      const exam = data.exams.find((e) => e.id === m.exam_id);
      return [
        name(m.student_id),
        exam?.name ?? "",
        exam?.date ?? "",
        Number(m.score),
        Number(exam?.total_marks ?? 0),
        percentage(Number(m.score), Number(exam?.total_marks ?? 0)),
      ];
    });
  }
  const labels: Record<string, string> = {
    students: "Student list",
    attendance: "Monthly attendance",
    fees: "Monthly fee collection",
    pending: "Pending fees",
    performance: "Student performance",
  };
  return (
    <>
      <Heading title="Reports" description="Your class records, ready to review and share.">
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => window.print()}>
            <Printer />
            <span className="hidden sm:inline">Print</span>
          </Button>
          <Button
            disabled={!rows.length}
            onClick={() => exportCsv(`${type}-${month}`, [header, ...rows])}
          >
            <Download />
            CSV
          </Button>
        </div>
      </Heading>
      <div className="toolbar">
        <select aria-label="Report type" value={type} onChange={(e) => setType(e.target.value)}>
          {Object.entries(labels).map(([key, label]) => (
            <option value={key} key={key}>
              {label}
            </option>
          ))}
        </select>
        {["attendance", "fees", "pending"].includes(type) && (
          <input
            aria-label="Report month"
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          />
        )}
      </div>
      <div className="panel mb-6">
        <div className="panel-head">
          <div>
            <h2>
              {data.profile.class_name} · {labels[type]}
            </h2>
            <p>
              {["attendance", "fees", "pending"].includes(type) ? month : "All records"} ·{" "}
              {rows.length} records
            </p>
          </div>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                {header.map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  {r.map((v, j) => (
                    <td key={j}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!rows.length && <Empty />}
      </div>
    </>
  );
}
