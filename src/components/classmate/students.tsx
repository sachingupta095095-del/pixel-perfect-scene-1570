import { useState } from "react";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Workspace } from "@/lib/classmate/data.functions";
import { money, today, plans, canAddStudent } from "@/lib/classmate/rules";
import { StudentName } from "./dashboard";
import { Heading, Modal, Empty, useSave, formText } from "./shared";
export function Students({ data }: { data: Workspace }) {
  const [search, setSearch] = useState("");
  const [batch, setBatch] = useState("");
  const [grade, setGrade] = useState("");
  const [editing, setEditing] = useState<Workspace["students"][number] | "new" | null>(null);
  const [deleting, setDeleting] = useState<Workspace["students"][number] | null>(null);
  const save = useSave();
  const plan = plans.find((p) => p.id === data.profile.plan_id) ?? plans[0];
  const rows = data.students.filter(
    (s) =>
      s.full_name.toLowerCase().includes(search.toLowerCase()) &&
      (!batch || s.batch_id === batch) &&
      (!grade || s.grade === grade),
  );
  const student = editing && editing !== "new" ? editing : null;
  return (
    <>
      <Heading
        title="Students"
        description={`${data.students.length} students · ${plan.name} plan${plan.limit ? ` · ${plan.limit} student limit` : ""}`}
      >
        <Button
          onClick={() => setEditing("new")}
          disabled={!canAddStudent(data.students.length, plan.limit)}
        >
          <Plus />
          Add student
        </Button>
      </Heading>
      {!canAddStudent(data.students.length, plan.limit) && (
        <div className="error-message">
          Your {plan.name} plan is full. You can still edit existing students.
        </div>
      )}
      <div className="toolbar">
        <div className="relative w-full sm:w-auto">
          <Search size={16} className="absolute left-3 top-3 text-muted-foreground" />
          <input
            className="pl-9"
            aria-label="Search students"
            placeholder="Search students…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          aria-label="Filter by batch"
          value={batch}
          onChange={(e) => setBatch(e.target.value)}
        >
          <option value="">All batches</option>
          {data.batches.map((b) => (
            <option value={b.id} key={b.id}>
              {b.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by class"
          value={grade}
          onChange={(e) => setGrade(e.target.value)}
        >
          <option value="">All classes</option>
          {[...new Set(data.students.map((s) => s.grade))].map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
      </div>
      <div className="panel mb-6">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>STUDENT</th>
                <th>CLASS / SUBJECT</th>
                <th>BATCH</th>
                <th>GUARDIAN / CONTACT</th>
                <th>MONTHLY FEE</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.id}>
                  <td>
                    <StudentName name={s.full_name} sub={`ID: ${s.id.slice(0, 8)}`} />
                  </td>
                  <td>
                    {s.grade}
                    <div className="text-muted-foreground text-xs mt-1">{s.subject}</div>
                  </td>
                  <td>{data.batches.find((b) => b.id === s.batch_id)?.name ?? "Unassigned"}</td>
                  <td>
                    {s.guardian_name || "—"}
                    <div className="text-muted-foreground text-xs mt-1">{s.contact || "—"}</div>
                  </td>
                  <td>{money(Number(s.monthly_fee))}</td>
                  <td>
                    <Button
                      variant="ghost"
                      size="icon"
                      title={`Edit ${s.full_name}`}
                      onClick={() => setEditing(s)}
                    >
                      <Pencil />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      title={`Delete ${s.full_name}`}
                      onClick={() => setDeleting(s)}
                    >
                      <Trash2 className="text-destructive" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!rows.length && (
          <Empty
            title={search || batch || grade ? "No matching students" : "Welcome to your new class"}
            description="Add students to begin managing your class."
          />
        )}
      </div>
      {editing && (
        <Modal
          title={student ? "Edit student" : "Add a new student"}
          close={() => setEditing(null)}
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              await save
                .mutateAsync({
                  action: "student",
                  ...(student ? { id: student.id } : {}),
                  values: {
                    full_name: formText(f, "full_name"),
                    guardian_name: formText(f, "guardian_name"),
                    contact: formText(f, "contact"),
                    grade: formText(f, "grade"),
                    subject: formText(f, "subject"),
                    batch_id: formText(f, "batch_id") || null,
                    admission_date: formText(f, "admission_date"),
                    monthly_fee: Number(f.get("monthly_fee")),
                  },
                })
                .then(() => setEditing(null))
                .catch(() => {});
            }}
          >
            <div className="form-grid">
              <label>
                Full name
                <input
                  name="full_name"
                  required
                  maxLength={120}
                  defaultValue={student?.full_name}
                />
              </label>
              <label>
                Parent / guardian name
                <input name="guardian_name" defaultValue={student?.guardian_name} />
              </label>
              <label>
                Contact number
                <input name="contact" type="tel" maxLength={30} defaultValue={student?.contact} />
              </label>
              <label>
                Class / grade
                <input
                  name="grade"
                  required
                  placeholder="e.g. Class 10"
                  defaultValue={student?.grade}
                />
              </label>
              <label>
                Subject
                <input name="subject" defaultValue={student?.subject} />
              </label>
              <label>
                Batch
                <select name="batch_id" defaultValue={student?.batch_id ?? ""}>
                  <option value="">Unassigned</option>
                  {data.batches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Admission date
                <input
                  type="date"
                  name="admission_date"
                  required
                  defaultValue={student?.admission_date ?? today()}
                />
              </label>
              <label>
                Monthly tuition fee (₹)
                <input
                  name="monthly_fee"
                  type="number"
                  min="0"
                  max="1000000"
                  step="0.01"
                  required
                  defaultValue={student?.monthly_fee}
                />
              </label>
            </div>
            <div className="form-actions">
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button disabled={save.isPending} type="submit">
                {save.isPending ? "Saving…" : "Save student"}
              </Button>
            </div>
          </form>
        </Modal>
      )}
      {deleting && (
        <Modal title="Delete this student?" close={() => setDeleting(null)}>
          <p className="text-muted-foreground leading-relaxed">
            Deleting {deleting.full_name} also permanently removes their attendance, fees and
            examination results.
          </p>
          <div className="form-actions">
            <Button variant="outline" onClick={() => setDeleting(null)}>
              Keep student
            </Button>
            <Button
              variant="destructive"
              disabled={save.isPending}
              onClick={() =>
                save
                  .mutateAsync({ action: "deleteStudent", id: deleting.id })
                  .then(() => setDeleting(null))
                  .catch(() => {})
              }
            >
              Delete student
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
