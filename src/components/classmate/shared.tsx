import type { ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X, Inbox } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { mutateWorkspace } from "@/lib/classmate/data.functions";
export function useSave() {
  const client = useQueryClient();
  const call = useServerFn(mutateWorkspace);
  return useMutation({
    mutationFn: (data: Parameters<typeof call>[0]["data"]) => call({ data }),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["workspace"] });
      toast.success("Saved successfully");
    },
    onError: (e) => toast.error(e.message),
  });
}
export function Modal({
  title,
  children,
  close,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
}) {
  return (
    <Dialog.Root
      open
      onOpenChange={(v) => {
        if (!v) close();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="modal-backdrop">
          <Dialog.Content
            className="modal"
            onClick={(e) => e.stopPropagation()}
            aria-describedby={undefined}
          >
            <div className="modal-header">
              <Dialog.Title asChild>
                <h2>{title}</h2>
              </Dialog.Title>
              <Button variant="ghost" size="icon" onClick={close} aria-label="Close dialog">
                <X />
              </Button>
            </div>
            {children}
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export function Heading({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children}
    </div>
  );
}
export function Empty({
  title = "No records yet",
  description = "Your saved records will appear here.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div className="empty">
      <Inbox size={30} />
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}
export const formText = (f: FormData, key: string) => String(f.get(key) ?? "").trim();
export function exportCsv(name: string, rows: (string | number)[][]) {
  const csv = rows
    .map((r) =>
      r
        .map((v) => {
          const text = String(v);
          const safe = /^[=+@\-\t\r]/.test(text) ? `'${text}` : text;
          return `"${safe.replaceAll('"', '""')}"`;
        })
        .join(","),
    )
    .join("\r\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `classmate-${name}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
