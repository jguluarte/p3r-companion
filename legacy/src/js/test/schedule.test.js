import { describe, it, expect } from "vitest";
import { Calendar } from "../calendar.js";
import { LineKinds } from "../line_kinds.js";
import { Schedule, UnknownSlot, UnreadableDate } from "../schedule.js";

const calendar = new Calendar();
const lineKinds = new LineKinds(
  { Fool: { schedule_name: null } },
  { software: {}, class: {} },
);

describe("a row of schedule text", () => {
  const row = "4/18|E|Story event → Fool 1;Skip weapons";

  it("reads its date into a day", () => {
    const schedule = new Schedule(row, calendar, lineKinds);
    expect(schedule.days[0]).toMatchObject({ month: 4, day: 18 });
  });

  it("reads its slot", () => {
    const schedule = new Schedule(row, calendar, lineKinds);
    expect(schedule.days[0].slots[0].slot).toBe("E");
  });

  it("reads each item as a line", () => {
    const schedule = new Schedule(row, calendar, lineKinds);
    const texts = schedule.lines.map((line) => line.text);
    expect(texts).toEqual(["Story event → Fool 1", "Skip weapons"]);
  });

  it("refuses a date that isn't month/day", () => {
    const row = "April 18|E|Story event → Fool 1";
    expect(() => new Schedule(row, calendar, lineKinds)).toThrow(
      UnreadableDate,
    );
  });

  it("refuses a slot the day doesn't have", () => {
    const row = "4/18|Evening|Story event → Fool 1";
    expect(() => new Schedule(row, calendar, lineKinds)).toThrow(UnknownSlot);
  });
});

describe("a line's id", () => {
  const row = "4/18|E|Story event → Fool 1;Skip weapons";

  it("is its date, slot and 0 for the first item", () => {
    const schedule = new Schedule(row, calendar, lineKinds);
    expect(schedule.lines[0].id).toBe("4-18-E-0");
  });

  it("counts a later item from 0", () => {
    const schedule = new Schedule(row, calendar, lineKinds);
    expect(schedule.lines[1].id).toBe("4-18-E-1");
  });

  it("adds a sub-line's step after a ~", () => {
    const schedule = new Schedule(row, calendar, lineKinds);
    expect(schedule.lines[0].subLineId(2)).toBe("4-18-E-0~2");
  });
});

describe("a line", () => {
  const row = "4/18|E|Story event → Fool 1";

  it("knows its day", () => {
    const schedule = new Schedule(row, calendar, lineKinds);
    expect(schedule.lines[0].day).toBe(schedule.days[0]);
  });

  it("knows its slot", () => {
    const schedule = new Schedule(row, calendar, lineKinds);
    expect(schedule.lines[0].slot).toBe("E");
  });

  it("knows its kind", () => {
    const schedule = new Schedule(row, calendar, lineKinds);
    expect(schedule.lines[0].kind).toEqual({
      category: "sl",
      arcana: "Fool",
      rank: 1,
      story: true,
    });
  });
});

describe("the schedule's order", () => {
  it("puts a date's slots in one day, earliest slot first", () => {
    const text = "4/21|E|Go to Tartarus\n4/21|AS|Skip weapons";
    const schedule = new Schedule(text, calendar, lineKinds);
    const slots = schedule.days[0].slots.map((daySlot) => daySlot.slot);
    expect(slots).toEqual(["AS", "E"]);
  });

  it("puts an earlier date's day first", () => {
    const text = "4/21|E|Go to Tartarus\n4/18|E|Story event → Fool 1";
    const schedule = new Schedule(text, calendar, lineKinds);
    const dates = schedule.days.map((day) => `${day.month}/${day.day}`);
    expect(dates).toEqual(["4/18", "4/21"]);
  });

  it("places each line by where it falls in the order", () => {
    const text = "4/21|E|Go to Tartarus\n4/21|AS|Skip weapons;Arcade";
    const schedule = new Schedule(text, calendar, lineKinds);
    const places = schedule.lines.map((line) => [line.text, line.place]);
    expect(places).toEqual([
      ["Skip weapons", 0],
      ["Arcade", 1],
      ["Go to Tartarus", 2],
    ]);
  });
});
