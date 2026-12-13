import { useState } from "react";
import { Plus, Trash2, Save, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import type { Workspace } from "@/lib/classmate/data.functions";
import { Heading, Modal, useSave, formText } from "./shared";
export function Settings({ data }: { data: Workspace }) {
  const save = useSave();
  const [batch, setBatch] = useState(false);
  const [deleting, setDeleting] = useState<Workspace["batches"][number] | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <>
      <Heading title="Settings" description="Make ClassMate feel like your class." />
      <div className="settings-grid mb-6">
        <section className="panel settings-panel">
          <h2>Teacher & class profile</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              save.mutate({
                action: "profile",
                full_name: formText(f, "full_name"),
                class_name: formText(f, "class_name"),
                contact: formText(f, "contact"),
              });
            }}
          >
            <label>
              Your name
              <input name="full_name" required defaultValue={data.profile.full_name} />
            </label>
            <label>
              Tuition class name
              <input name="class_name" required defaultValue={data.profile.class_name} />
            </label>
            <label>
              Contact details
              <input name="contact" defaultValue={data.profile.contact} />
            </label>
            <Button className="justify-self-start" type="submit" disabled={save.isPending}>
              <Save />
              Save profile
            </Button>
          </form>
        </section>
        <section className="panel settings-panel">
          <h2>Change password</h2>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const f = new FormData(form);
              if (formText(f, "password") !== formText(f, "confirm")) {
                setMessage("The new passwords do not match.");
                return;
              }
              setBusy(true);
              const { error } = await supabase.auth.updateUser({
                password: formText(f, "password"),
                current_password: formText(f, "current"),
              });
              setBusy(false);
              setMessage(error?.message ?? "Password updated successfully.");
              if (!error) form.reset();
            }}
          >
            <label>
              Current password
              <input name="current" type="password" autoComplete="current-password" required />
            </label>
            <label>
              New password
              <input
                name="password"
                type="password"
                minLength={8}
                autoComplete="new-password"
                required
              />
            </label>
            <label>
              Confirm new password
              <input
                name="confirm"
                type="password"
                minLength={8}
                autoComplete="new-password"
                required
              />
            </label>
            {message && (
              <p className="text-sm text-muted-foreground" role="status">
                {message}
              </p>
            )}
            <Button className="justify-self-start" disabled={busy} type="submit">
              <KeyRound />
              {busy ? "Updating…" : "Update password"}
            </Button>
          </form>
        </section>
      </div>
      <section className="panel mb-6">
        <div className="panel-head">
          <h2>Your batches</h2>
          <Button onClick={() => setBatch(true)}>
            <Plus />
            Add batch
          </Button>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>BATCH NAME</th>
                <th>SCHEDULE</th>
                <th>STUDENTS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {data.batches.map((b) => (
                <tr key={b.id}>
                  <td>{b.name}</td>
                  <td>{b.schedule || "—"}</td>
                  <td>{data.students.filter((s) => s.batch_id === b.id).length}</td>
                  <td>
                    <Button
                      variant="ghost"
                      size="icon"
                      title={`Delete ${b.name}`}
                      onClick={() => setDeleting(b)}
                    >
                      <Trash2 />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!data.batches.length && <p className="empty">No batches yet.</p>}
      </section>
      {batch && (
        <Modal title="Add batch" close={() => setBatch(false)}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              save
                .mutateAsync({
                  action: "batch",
                  name: formText(f, "name"),
                  schedule: formText(f, "schedule"),
                })
                .then(() => setBatch(false))
                .catch(() => {});
            }}
          >
            <div className="form-grid">
              <label>
                Batch name
                <input name="name" required placeholder="Morning batch" />
              </label>
              <label>
                Schedule
                <input name="schedule" placeholder="8:00 – 9:30 AM" />
              </label>
            </div>
            <div className="form-actions">
              <Button type="button" variant="outline" onClick={() => setBatch(false)}>
                Cancel
              </Button>
              <Button disabled={save.isPending} type="submit">
                Save batch
              </Button>
            </div>
          </form>
        </Modal>
      )}
      {deleting && (
        <Modal title="Delete batch?" close={() => setDeleting(null)}>
          <p className="text-muted-foreground">
            {data.students.some((s) => s.batch_id === deleting.id)
              ? "Move all students to another batch before deleting this one."
              : `Delete ${deleting.name}?`}
          </p>
          <div className="form-actions">
            <Button variant="outline" onClick={() => setDeleting(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={save.isPending || data.students.some((s) => s.batch_id === deleting.id)}
              onClick={() =>
                save
                  .mutateAsync({ action: "deleteBatch", id: deleting.id })
                  .then(() => setDeleting(null))
                  .catch(() => {})
              }
            >
              Delete batch
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
