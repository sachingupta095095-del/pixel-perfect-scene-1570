import { useState } from "react";
import { Plus, Printer, Trash2, Wallet, Clock3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Workspace } from "@/lib/classmate/data.functions";
import { today, money, pendingAmount } from "@/lib/classmate/rules";
import { StudentName } from "./dashboard";
import { Heading, Modal, Empty, useSave, formText } from "./shared";
export function Fees({ data }: { data: Workspace }) {
  const [month, setMonth] = useState(today().slice(0, 7));
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"payments" | "pending">("payments");
  const [adding, setAdding] = useState(false);
  const [receipt, setReceipt] = useState<Workspace["fees"][number] | null>(null);
  const [deleting, setDeleting] = useState<Workspace["fees"][number] | null>(null);
  const save = useSave();
  const matched = (id: string) =>
    data.students
      .find((s) => s.id === id)
      ?.full_name.toLowerCase()
      .includes(search.toLowerCase());
  const paid = (id: string) =>
    data.fees
      .filter((f) => f.student_id === id && f.fee_month === month)
      .reduce((v, f) => v + Number(f.amount), 0);
  const pending = data.students
    .map((s) => ({ ...s, pending: pendingAmount(Number(s.monthly_fee), paid(s.id)) }))
    .filter((s) => s.pending > 0 && matched(s.id));
  const fees = data.fees.filter((f) => f.fee_month === month && matched(f.student_id));
  function closeReceipt() {
    setReceipt(null);
    document.body.classList.remove("receipt-printing");
  }
  return (
    <>
      <Heading title="Fees" description="A clear picture of your payments and pending fees.">
        <Button disabled={!data.students.length} onClick={() => setAdding(true)}>
          <Plus />
          Record payment
        </Button>
      </Heading>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-top">
            All-time collection <Wallet size={18} />
          </div>
          <h2>{money(data.fees.reduce((v, f) => v + Number(f.amount), 0))}</h2>
          <p>Manual payments recorded</p>
        </div>
        <div className="stat-card">
          <div className="stat-top">
            Selected month collected <Wallet size={18} />
          </div>
          <h2>
            {money(
              data.fees
                .filter((f) => f.fee_month === month)
                .reduce((v, f) => v + Number(f.amount), 0),
            )}
          </h2>
          <p>{month}</p>
        </div>
        <div className="stat-card">
          <div className="stat-top">
            Pending fees <Clock3 size={18} />
          </div>
          <h2>
            {money(
              data.students.reduce(
                (v, s) => v + pendingAmount(Number(s.monthly_fee), paid(s.id)),
                0,
              ),
            )}
          </h2>
          <p>Selected fee month</p>
        </div>
      </div>
      <div className="toolbar">
        <Button
          variant={tab === "payments" ? "default" : "outline"}
          onClick={() => setTab("payments")}
        >
          Payment history
        </Button>
        <Button
          variant={tab === "pending" ? "default" : "outline"}
          onClick={() => setTab("pending")}
        >
          Pending fees
        </Button>
        <input
          type="month"
          aria-label="Fee month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
        />
        <input
          placeholder="Search by student…"
          aria-label="Search payments"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div className="panel mb-6">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>STUDENT</th>
                <th>FEE MONTH</th>
                <th>AMOUNT</th>
                <th>STATUS</th>
                <th>{tab === "payments" ? "PAYMENT DATE" : "MONTHLY FEE"}</th>
                <th>{tab === "payments" ? "METHOD / RECEIPT" : "PAID SO FAR"}</th>
              </tr>
            </thead>
            <tbody>
              {tab === "payments"
                ? fees.map((f) => (
                    <tr key={f.id}>
                      <td>
                        <StudentName
                          name={
                            data.students.find((s) => s.id === f.student_id)?.full_name ?? "Student"
                          }
                        />
                      </td>
                      <td>{f.fee_month}</td>
                      <td>{money(Number(f.amount))}</td>
                      <td>
                        <span className="badge paid">Received</span>
                      </td>
                      <td>{f.payment_date}</td>
                      <td>
                        {f.method}
                        <Button
                          size="icon"
                          variant="ghost"
                          title="View receipt"
                          onClick={() => {
                            setReceipt(f);
                            document.body.classList.add("receipt-printing");
                          }}
                        >
                          <Printer />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          title="Delete payment"
                          onClick={() => setDeleting(f)}
                        >
                          <Trash2 className="text-destructive" />
                        </Button>
                      </td>
                    </tr>
                  ))
                : pending.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <StudentName name={s.full_name} />
                      </td>
                      <td>{month}</td>
                      <td>{money(s.pending)}</td>
                      <td>
                        <span className="badge pending">
                          {paid(s.id) > 0 ? "Part paid" : "Pending"}
                        </span>
                      </td>
                      <td>{money(Number(s.monthly_fee))}</td>
                      <td>{money(paid(s.id))}</td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
        {!(tab === "payments" ? fees : pending).length && (
          <Empty title={tab === "pending" ? "No pending fees" : "No payments found"} />
        )}
      </div>
      {adding && (
        <Modal title="Record a fee payment" close={() => setAdding(false)}>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              await save
                .mutateAsync({
                  action: "fee",
                  student_id: formText(f, "student_id"),
                  amount: Number(f.get("amount")),
                  fee_month: formText(f, "fee_month"),
                  payment_date: formText(f, "payment_date"),
                  method: formText(f, "method") as "Cash" | "UPI" | "Bank transfer" | "Other",
                })
                .then(() => setAdding(false))
                .catch(() => {});
            }}
          >
            <div className="form-grid">
              <label>
                Student
                <select name="student_id" required>
                  <option value="">Choose a student</option>
                  {data.students.map((s) => (
                    <option value={s.id} key={s.id}>
                      {s.full_name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Amount (₹)
                <input type="number" name="amount" min="0.01" max="1000000" step="0.01" required />
              </label>
              <label>
                Fee month
                <input type="month" name="fee_month" defaultValue={month} required />
              </label>
              <label>
                Payment date
                <input type="date" name="payment_date" defaultValue={today()} required />
              </label>
              <label>
                Payment method
                <select name="method">
                  {["Cash", "UPI", "Bank transfer", "Other"].map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="form-actions">
              <Button variant="outline" type="button" onClick={() => setAdding(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={save.isPending}>
                Save payment
              </Button>
            </div>
          </form>
        </Modal>
      )}
      {receipt && (
        <Modal title="Fee receipt" close={closeReceipt}>
          <div className="receipt">
            <h2>{data.profile.class_name}</h2>
            <p className="text-muted-foreground mt-2">{data.profile.contact}</p>
            <dl>
              <div>
                <dt>Receipt number</dt>
                <dd>{receipt.id.slice(0, 8).toUpperCase()}</dd>
              </div>
              <div>
                <dt>Student</dt>
                <dd>{data.students.find((s) => s.id === receipt.student_id)?.full_name}</dd>
              </div>
              <div>
                <dt>Payment date</dt>
                <dd>{receipt.payment_date}</dd>
              </div>
              <div>
                <dt>Fee month</dt>
                <dd>{receipt.fee_month}</dd>
              </div>
              <div>
                <dt>Payment method</dt>
                <dd>{receipt.method}</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>Received</dd>
              </div>
            </dl>
            <div className="receipt-total">{money(Number(receipt.amount))}</div>
          </div>
          <div className="form-actions">
            <Button variant="outline" onClick={closeReceipt}>
              Close
            </Button>
            <Button onClick={() => window.print()}>
              <Printer />
              Print receipt
            </Button>
          </div>
        </Modal>
      )}
      {deleting && (
        <Modal title="Delete payment?" close={() => setDeleting(null)}>
          <p>
            This removes the {money(Number(deleting.amount))} payment from the student’s fee
            history.
          </p>
          <div className="form-actions">
            <Button variant="outline" onClick={() => setDeleting(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={save.isPending}
              onClick={() =>
                save
                  .mutateAsync({ action: "deleteFee", id: deleting.id })
                  .then(() => setDeleting(null))
                  .catch(() => {})
              }
            >
              Delete payment
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
