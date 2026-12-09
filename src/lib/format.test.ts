import { describe, expect, it } from "vitest";

import { formatPrice } from "@/lib/format";

describe("formatPrice", () => {
  it("convierte centavos a pesos mexicanos", () => {
    expect(formatPrice(4500)).toBe("$45.00");
    expect(formatPrice(1234567)).toBe("$12,345.67");
    expect(formatPrice(0)).toBe("$0.00");
  });
});