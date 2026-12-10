import { describe, expect, it } from "vitest";

import { canTransition, isOrderStatus } from "@/lib/order-status";

describe("canTransition", () => {
  it("permite las transiciones válidas", () => {
    expect(canTransition("paid", "shipped")).toBe(true);
    expect(canTransition("paid", "cancelled")).toBe(true);
    expect(canTransition("shipped", "delivered")).toBe(true);
  });

  it("rechaza saltos y regresos", () => {
    expect(canTransition("paid", "delivered")).toBe(false);
    expect(canTransition("delivered", "paid")).toBe(false);
    expect(canTransition("cancelled", "shipped")).toBe(false);
  });
});

describe("isOrderStatus", () => {
  it("solo acepta estados reales", () => {
    expect(isOrderStatus("shipped")).toBe(true);
    expect(isOrderStatus("enviado")).toBe(false);
    expect(isOrderStatus("toString")).toBe(false);
    expect(isOrderStatus(undefined)).toBe(false);
  });
});