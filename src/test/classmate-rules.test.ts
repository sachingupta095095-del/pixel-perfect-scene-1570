import { describe, expect, it } from "vitest";
import { plans, canAddStudent, pendingAmount, percentage } from "@/lib/classmate/rules";
import { demo } from "@/lib/classmate/demo";

describe("ClassMate business rules", () => {
  it("Free costs ₹0 and stops at 10 students", () => {
    expect(plans[0].price).toBe(0);
    expect(plans[0].limit).toBe(10);
    expect(canAddStudent(9, plans[0].limit)).toBe(true);
    expect(canAddStudent(10, plans[0].limit)).toBe(false);
  });
  it("Starter costs ₹99 and stops at 20 students", () => {
    expect(plans[1].price).toBe(99);
    expect(plans[1].limit).toBe(20);
    expect(canAddStudent(19, plans[1].limit)).toBe(true);
    expect(canAddStudent(20, plans[1].limit)).toBe(false);
  });
  it("Pro costs ₹199 per month", () => {
    expect(plans[2].price).toBe(199);
  });
  it("partial payments reduce pending fees and overpayments never make negative debt", () => {
    expect(pendingAmount(1500, 500)).toBe(1000);
    expect(pendingAmount(1500, 2000)).toBe(0);
  });
  it("calculates marks and attendance percentages", () => {
    expect(percentage(18, 20)).toBe(90);
    expect(percentage(0, 0)).toBe(0);
  });
  it("the optional demo contains 10 students and 2 batches", () => {
    expect(demo.students).toHaveLength(10);
    expect(demo.batches).toHaveLength(2);
  });
});
