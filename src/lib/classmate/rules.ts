export const plans = [
  {
    id: "free",
    name: "Free",
    price: 0,
    limit: 10,
    features: ["10 students", "Student management", "Attendance tracking", "Basic fee tracking"],
  },
  {
    id: "starter",
    name: "Starter",
    price: 99,
    limit: 20,
    features: ["20 students", "Complete attendance management", "Fee management", "Basic reports"],
  },
  {
    id: "pro",
    name: "Pro",
    price: 199,
    limit: null,
    features: ["Higher student limits", "Advanced reports", "Academic performance", "CSV exports"],
  },
] as const;
export function pendingAmount(fee: number, paid: number) {
  return Math.max(0, fee - paid);
}
export function percentage(score: number, total: number) {
  return total > 0 ? Math.round((score / total) * 100) : 0;
}
export function canAddStudent(count: number, limit: number | null) {
  return limit === null || count < limit;
}
export const money = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
export const today = () => new Date().toLocaleDateString("en-CA");
