import { describe, it, expect } from "vitest";
import { Calendar } from "../calendar.js";

const calendar = new Calendar();

describe("the school year", () => {
  it("puts April in the first year", () => {
    expect(calendar.year(4)).toBe(2009);
  });

  it("puts January in the next year", () => {
    expect(calendar.year(1)).toBe(2010);
  });

  it("keys 3/31 after 4/1", () => {
    expect(calendar.dateKey(3, 31)).toBeGreaterThan(calendar.dateKey(4, 1));
  });
});

describe("the slots of the day", () => {
  it("orders After school before Evening", () => {
    expect(calendar.slotOrder("AS")).toBeLessThan(calendar.slotOrder("E"));
  });

  it("has Evening", () => {
    expect(calendar.hasSlot("E")).toBe(true);
  });

  it("has no slot by its name in full", () => {
    expect(calendar.hasSlot("Evening")).toBe(false);
  });
});
