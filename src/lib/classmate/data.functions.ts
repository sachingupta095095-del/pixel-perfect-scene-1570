import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
const id = z.string().uuid();
const date = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((v) => !Number.isNaN(Date.parse(v)), "Invalid date");
const student = z.object({
  full_name: z.string().trim().min(1).max(120),
  guardian_name: z.string().trim().max(120),
  contact: z.string().max(30),
  grade: z.string().trim().min(1).max(40),
  subject: z.string().max(100),
  batch_id: id.nullable(),
  admission_date: date,
  monthly_fee: z.number().min(0).max(1000000),
});
const mutation = z.discriminatedUnion("action", [
  z.object({ action: z.literal("student"), id: id.optional(), values: student }),
  z.object({ action: z.literal("deleteStudent"), id }),
  z.object({
    action: z.literal("batch"),
    name: z.string().trim().min(1).max(100),
    schedule: z.string().max(100),
  }),
  z.object({ action: z.literal("deleteBatch"), id }),
  z.object({
    action: z.literal("attendance"),
    date,
    rows: z
      .array(z.object({ student_id: id, status: z.enum(["present", "absent"]) }))
      .min(1)
      .max(1000),
  }),
  z.object({
    action: z.literal("fee"),
    student_id: id,
    amount: z.number().positive().max(1000000),
    payment_date: date,
    fee_month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
    method: z.enum(["Cash", "UPI", "Bank transfer", "Other"]),
  }),
  z.object({ action: z.literal("deleteFee"), id }),
  z.object({
    action: z.literal("exam"),
    name: z.string().trim().min(1).max(120),
    subject: z.string().trim().min(1).max(100),
    date,
    total_marks: z.number().positive().max(10000),
  }),
  z.object({
    action: z.literal("marks"),
    exam_id: id,
    rows: z
      .array(z.object({ student_id: id, score: z.number().min(0) }))
      .min(1)
      .max(1000),
  }),
  z.object({
    action: z.literal("profile"),
    full_name: z.string().trim().min(1).max(120),
    class_name: z.string().trim().min(1).max(120),
    contact: z.string().max(30),
  }),
]);
export const getWorkspace = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const db = context.supabase;
    // Bounded paging avoids silently losing records at the Data API's row ceiling.
    async function read<T>(
      fetchPage: (
        from: number,
        to: number,
      ) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
    ) {
      const rows: T[] = [];
      for (let page = 0; page < 100; page++) {
        const result = await fetchPage(page * 1000, page * 1000 + 999);
        if (result.error) throw new Error(result.error.message);
        rows.push(...(result.data ?? []));
        if ((result.data?.length ?? 0) < 1000) return rows;
      }
      throw new Error("Too many records to load. Please contact your class administrator.");
    }
    const [profile, students, batches, attendance, fees, exams, marks] = await Promise.all([
      db.from("profiles").select("*").eq("id", context.userId).single(),
      read((a, b) =>
        db.from("students").select("*").order("created_at", { ascending: false }).range(a, b),
      ),
      read((a, b) => db.from("batches").select("*").order("created_at").range(a, b)),
      read((a, b) =>
        db
          .from("attendance")
          .select("*")
          .order("date", { ascending: false })
          .order("id")
          .range(a, b),
      ),
      read((a, b) =>
        db
          .from("fees")
          .select("*")
          .order("payment_date", { ascending: false })
          .order("id")
          .range(a, b),
      ),
      read((a, b) =>
        db.from("exams").select("*").order("created_at", { ascending: false }).range(a, b),
      ),
      read((a, b) => db.from("marks").select("*").order("id").range(a, b)),
    ]);
    if (profile.error) throw new Error(profile.error.message);
    return {
      profile: profile.data,
      students,
      batches,
      attendance,
      fees,
      exams,
      marks,
      userId: context.userId,
    };
  });
export type Workspace = Awaited<ReturnType<typeof getWorkspace>>;
export const mutateWorkspace = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(mutation)
  .handler(async ({ data, context }) => {
    const db = context.supabase;
    const teacher_id = context.userId;
    let result;
    switch (data.action) {
      case "student":
        result = data.id
          ? await db
              .from("students")
              .update(data.values)
              .eq("id", data.id)
              .eq("teacher_id", teacher_id)
          : await db.from("students").insert({ ...data.values, teacher_id });
        break;
      case "deleteStudent":
        result = await db.from("students").delete().eq("id", data.id).eq("teacher_id", teacher_id);
        break;
      case "batch":
        result = await db
          .from("batches")
          .insert({ teacher_id, name: data.name, schedule: data.schedule });
        break;
      case "deleteBatch":
        result = await db.from("batches").delete().eq("id", data.id).eq("teacher_id", teacher_id);
        break;
      case "attendance":
        result = await db.from("attendance").upsert(
          data.rows.map((r) => ({ ...r, teacher_id, date: data.date })),
          { onConflict: "student_id,date" },
        );
        break;
      case "fee": {
        const { action, ...fee } = data;
        result = await db.from("fees").insert({ ...fee, teacher_id });
        break;
      }
      case "deleteFee":
        result = await db.from("fees").delete().eq("id", data.id).eq("teacher_id", teacher_id);
        break;
      case "exam": {
        const { action, ...exam } = data;
        result = await db.from("exams").insert({ ...exam, teacher_id });
        break;
      }
      case "marks":
        result = await db.from("marks").upsert(
          data.rows.map((r) => ({ ...r, teacher_id, exam_id: data.exam_id })),
          { onConflict: "student_id,exam_id" },
        );
        break;
      case "profile": {
        const { action, ...values } = data;
        result = await db.from("profiles").update(values).eq("id", teacher_id);
        break;
      }
    }
    if (result.error) throw new Error(result.error.message);
    return { ok: true };
  });
