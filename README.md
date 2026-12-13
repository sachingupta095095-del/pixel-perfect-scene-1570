# ClassMate

A tuition-class management MVP for independent teachers and small coaching classes.

## Stack

This Lovable app uses React, TypeScript, TanStack Start, Tailwind CSS, Lucide icons and Lovable Cloud (PostgreSQL and managed authentication). Flask, Jinja2 and SQLite are not supported by the hosted Lovable app runtime, so this is not a Python implementation.

## Run locally

1. Install Bun and a current Node.js release.
2. Download or clone the source and run `bun install`.
3. Run `bun run dev --host 0.0.0.0 --port 8080`.
4. Open `http://localhost:8080`.
5. Create a teacher account, confirm the email, and sign in.

The included generated `.env` contains public browser configuration only. Private server bindings are managed by Lovable Cloud; keep secrets out of source control. Local protected server actions need the Cloud runtime bindings, not only the browser configuration; the Lovable preview supplies those automatically.

## First use

- `/` shows a clearly labeled demo, not a teacher's private records.
- Sign up at `/auth`, confirm the email, and open `/dashboard`.
- Add batches in Settings; add students in Students.
- Select a date and batch in Attendance, mark every displayed student, and save.
- Record manual fee payments, review pending balances and print receipts in Fees.
- Create examinations and enter marks in Academic Performance.
- Print or export the five report types to CSV in Reports.

New teacher accounts start empty. The public demo has ten fictional students and two batches. It is not inserted into private teacher accounts.

## Source organization

- `src/routes`: individual pages, page metadata and the protected teacher layout.
- `src/components/classmate`: dashboard, shell, forms and management views.
- `src/lib/classmate/data.functions.ts`: authenticated, validated server actions.
- `src/lib/classmate/rules.ts`: fee calculations and plan rules.
- `src/integrations`: generated Cloud clients and authentication helpers.
- `drizzle/migrations`: applied database definitions, permissions, constraints and indexes.
- `src/test`: focused business-rule and route tests.

## Security

All private tables use teacher-scoped row-level security. Composite foreign keys prevent linking another teacher's student, batch or exam. Server actions validate inputs and authenticate callers independently of page access. Daily attendance is unique per student and date; saving again updates it. Marks cannot exceed the examination total. Student limits are enforced in the database as well as the UI. Password hashing and account sessions are handled by managed authentication. Server actions retain the template's CSRF middleware. Destructive UI actions ask for confirmation. CSV output guards spreadsheet formula injection.

## Plans and MVP limitations

- Free: ₹0/month, up to 10 students.
- Starter: ₹99/month, up to 20 students.
- Pro: ₹199/month, a higher student limit not yet specified.

Paid plans are displayed but cannot be activated through the app. No billing or payment gateway is integrated; tuition payments are manually recorded only. The Pro cap must be agreed before paid activation is enabled. There is no fabricated checkout or automatic upgrade. Reports and academic management are available to test the MVP; feature entitlements beyond student limits are not enforced.

## Tests

Run `bunx vitest run --maxWorkers=2`.

The initial verification also exercised a temporary test-teacher session in the browser: adding a batch and student, saving attendance, recording a fee, opening a receipt, saving examination marks, exporting CSV and reading the actual dashboard totals back. Desktop and mobile layouts were checked. Email delivery and password-recovery links require verification with an actual email inbox.

## Publish

Publish through Lovable so the Cloud environment and server functions deploy together. This repository's local configuration is not a standalone Flask distribution. Cloud migrations have already been applied to the connected project; don't reapply them blindly to that same database.

## Additional verification

A direct request to create an eleventh Free-plan student was rejected by the database, and the add-student control disabled at ten. Signing out prevented reopening private student pages. The database security check returned no issues. Google and Lovable providers were enabled and their buttons rendered; their external sign-in journeys have not been exercised.
