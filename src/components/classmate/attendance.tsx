import { useState } from "react";
import { Save, Check, X, CalendarCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Workspace } from "@/lib/classmate/data.functions";
import { today, percentage } from "@/lib/classmate/rules";
import { StudentName } from "./dashboard";
import { Heading, Empty, useSave } from "./shared";
export function Attendance({ data }: { data: Workspace }) {
  const [date, setDate] = useState(today());
  const [batch, setBatch] = useState("");
  const [history, setHistory] = useState(false);
  const [draft, setDraft] = useState<Record<string, "present" | "absent">>({});
  const save = useSave();
  const students = data.students.filter((s) => !batch || s.batch_id === batch);
  const status = (id: string) =>
    draft[id] ?? data.attendance.find((a) => a.student_id === id && a.date === date)?.status;
  return (
    <>
      <Heading title="Attendance" description="Every student, every day. Keep your class on track.">
        <Button
          disabled={save.isPending || !students.length || students.some((s) => !status(s.id))}
          onClick={() =>
            save
              .mutateAsync({
                action: "attendance",
                date,
                rows: students.map((s) => ({
                  student_id: s.id,
                  status: status(s.id) === "present" ? "present" : "absent",
                })),
              })
              .then(() => setDraft({}))
              .catch(() => {})
          }
        >
          <Save />
          {save.isPending ? "Saving…" : "Save attendance"}
        </Button>
      </Heading>
      <div className="toolbar">
        <input
          type="date"
          aria-label="Attendance date"
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
            setDraft({});
          }}
        />
        <select
          aria-label="Attendance batch"
          value={batch}
          onChange={(e) => {
            setBatch(e.target.value);
            setDraft({});
          }}
        >
          <option value="">All batches</option>
          {data.batches.map((b) => (
            <option value={b.id} key={b.id}>
              {b.name}
            </option>
          ))}
        </select>
        <Button variant={history ? "default" : "outline"} onClick={() => setHistory(!history)}>
          <CalendarCheck />
          {history ? "Daily attendance" : "Attendance history"}
        </Button>
        {!history && (
          <Button
            variant="outline"
            disabled={!students.length}
            onClick={() => setDraft(Object.fromEntries(students.map((s) => [s.id, "present"])))}
          >
            <Check />
            Mark all present
          </Button>
        )}
      </div>
      <section className="panel mb-6">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>STUDENT</th>
                {history ? (
                  <>
                    <th>DATE</th>
                    <th>STATUS</th>
                  </>
                ) : (
                  <>
                    <th>CLASS</th>
                    <th>ALL-TIME ATTENDANCE</th>
                    <th>STATUS</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {history
                ? data.attendance
                    .filter((a) => students.some((s) => s.id === a.student_id))
                    .map((a) => (
                      <tr key={a.id}>
                        <td>
                          <StudentName
                            name={
                              data.students.find((s) => s.id === a.student_id)?.full_name ??
                              "Student"
                            }
                          />
                        </td>
                        <td>{a.date}</td>
                        <td>
                          <span className={`badge ${a.status}`}>{a.status}</span>
                        </td>
                      </tr>
                    ))
                : students.map((s) => {
                    const records = data.attendance.filter((a) => a.student_id === s.id);
                    return (
                      <tr key={s.id}>
                        <td>
                          <StudentName name={s.full_name} />
                        </td>
                        <td>{s.grade}</td>
                        <td>
                          {records.length
                            ? `${percentage(records.filter((a) => a.status === "present").length, records.length)}%`
                            : "Not recorded"}
                        </td>
                        <td>
                          <div className="flex gap-2">
                            <Button
                              variant={status(s.id) === "present" ? "default" : "outline"}
                              size="sm"
                              onClick={() => setDraft({ ...draft, [s.id]: "present" })}
                            >
                              <Check />
                              Present
                            </Button>
                            <Button
                              variant={status(s.id) === "absent" ? "destructive" : "outline"}
                              size="sm"
                              onClick={() => setDraft({ ...draft, [s.id]: "absent" })}
                            >
                              <X />
                              Absent
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
            </tbody>
          </table>
        </div>
        {(!students.length || (history && !data.attendance.length)) && <Empty />}
      </section>
    </>
  );
}
