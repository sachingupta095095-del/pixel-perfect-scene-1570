import { useState } from "react";
import { Plus, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Workspace } from "@/lib/classmate/data.functions";
import { today, percentage } from "@/lib/classmate/rules";
import { StudentName } from "./dashboard";
import { Heading, Modal, Empty, useSave, formText } from "./shared";
export function Academic({ data }: { data: Workspace }) {
  const [adding, setAdding] = useState(false);
  const [selected, setSelected] = useState(data.exams[0]?.id ?? "");
  const [draft, setDraft] = useState<Record<string, string>>({});
  const save = useSave();
  const exam = data.exams.find((e) => e.id === selected);
  const mark = (id: string) =>
    draft[id] ??
    String(data.marks.find((m) => m.exam_id === selected && m.student_id === id)?.score ?? "");
  return (
    <>
      <Heading
        title="Academic performance"
        description="Celebrate progress and keep learning on track."
      >
        <Button onClick={() => setAdding(true)}>
          <Plus />
          Add examination
        </Button>
      </Heading>
      <div className="toolbar">
        <select
          aria-label="Select examination"
          value={selected}
          onChange={(e) => {
            setSelected(e.target.value);
            setDraft({});
          }}
        >
          <option value="">Choose an examination</option>
          {data.exams.map((e) => (
            <option value={e.id} key={e.id}>
              {e.name} · {e.date}
            </option>
          ))}
        </select>
        {exam && (
          <>
            <span className="badge">
              {exam.subject} · Out of {exam.total_marks}
            </span>
            <Button
              disabled={save.isPending || !data.students.some((s) => mark(s.id) !== "")}
              onClick={() =>
                save
                  .mutateAsync({
                    action: "marks",
                    exam_id: selected,
                    rows: data.students
                      .filter((s) => mark(s.id) !== "")
                      .map((s) => ({ student_id: s.id, score: Number(mark(s.id)) })),
                  })
                  .then(() => setDraft({}))
                  .catch(() => {})
              }
            >
              <Save />
              Save marks
            </Button>
          </>
        )}
      </div>
      <div className="panel mb-6">
        {exam ? (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>STUDENT</th>
                  <th>CLASS</th>
                  <th>MARKS / {exam.total_marks}</th>
                  <th>PERCENTAGE</th>
                </tr>
              </thead>
              <tbody>
                {data.students.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <StudentName name={s.full_name} />
                    </td>
                    <td>{s.grade}</td>
                    <td>
                      <input
                        aria-label={`Marks for ${s.full_name}`}
                        className="max-w-32"
                        type="number"
                        min="0"
                        max={exam.total_marks}
                        step="0.5"
                        value={mark(s.id)}
                        onChange={(e) => setDraft({ ...draft, [s.id]: e.target.value })}
                      />
                    </td>
                    <td>
                      {mark(s.id) === ""
                        ? "—"
                        : `${percentage(Number(mark(s.id)), Number(exam.total_marks))}%`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty
            title="Choose or add an examination"
            description="Student results will appear here."
          />
        )}
      </div>
      <section className="panel mb-6">
        <div className="panel-head">
          <h2>Examination history</h2>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>EXAMINATION</th>
                <th>SUBJECT</th>
                <th>DATE</th>
                <th>TOTAL MARKS</th>
                <th>RESULTS ENTERED</th>
              </tr>
            </thead>
            <tbody>
              {data.exams.map((e) => (
                <tr key={e.id}>
                  <td>
                    <Button
                      variant="link"
                      onClick={() => {
                        setSelected(e.id);
                        setDraft({});
                      }}
                    >
                      {e.name}
                    </Button>
                  </td>
                  <td>{e.subject}</td>
                  <td>{e.date}</td>
                  <td>{e.total_marks}</td>
                  <td>{data.marks.filter((m) => m.exam_id === e.id).length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!data.exams.length && <Empty />}
      </section>
      {adding && (
        <Modal title="Add examination" close={() => setAdding(false)}>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              await save
                .mutateAsync({
                  action: "exam",
                  name: formText(f, "name"),
                  subject: formText(f, "subject"),
                  date: formText(f, "date"),
                  total_marks: Number(f.get("total_marks")),
                })
                .then(() => setAdding(false))
                .catch(() => {});
            }}
          >
            <div className="form-grid">
              <label>
                Examination name
                <input name="name" required />
              </label>
              <label>
                Subject
                <input name="subject" required />
              </label>
              <label>
                Examination date
                <input name="date" type="date" defaultValue={today()} required />
              </label>
              <label>
                Total marks
                <input
                  name="total_marks"
                  type="number"
                  min="1"
                  max="10000"
                  defaultValue="100"
                  required
                />
              </label>
            </div>
            <div className="form-actions">
              <Button variant="outline" type="button" onClick={() => setAdding(false)}>
                Cancel
              </Button>
              <Button disabled={save.isPending} type="submit">
                Save examination
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
