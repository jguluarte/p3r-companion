import { SLOTS, dateKey } from "./calendar.js";

export class UnreadableDate extends Error {
  constructor(date) {
    super(`"${date}" is not a month/day date`);
  }
}

export class UnknownSlot extends Error {
  constructor(slot) {
    super(`"${slot}" is not a slot of the day`);
  }
}

class Row {
  constructor(text) {
    const [date, slot, items] = text.split("|");
    const monthAndDay = date.match(/^(\d+)\/(\d+)$/);
    if (!monthAndDay) throw new UnreadableDate(date);
    if (!Object.hasOwn(SLOTS, slot)) throw new UnknownSlot(slot);
    this.month = +monthAndDay[1];
    this.day = +monthAndDay[2];
    this.slot = slot;
    this.items = items.split(";").map((item) => item.trim());
  }
  get dateKey() {
    return dateKey(this.month, this.day);
  }
  get slotOrder() {
    return SLOTS[this.slot][1];
  }
}

class Line {
  constructor({ day, slot, index, text, kind, place }) {
    this.id = `${day.m}-${day.d}-${slot}-${index}`;
    this.t = text;
    this.day = day;
    this.slot = slot;
    this.c = kind;
    this.ix = place;
  }
  subLineId(step) {
    return `${this.id}~${step}`;
  }
}

export class Schedule {
  days = [];
  lines = [];
  constructor(text, lineKinds) {
    const rows = text
      .trim()
      .split("\n")
      .map((row) => new Row(row));
    rows.sort((a, b) => a.dateKey - b.dateKey || a.slotOrder - b.slotOrder);
    for (const row of rows) this.#add(row, lineKinds);
  }
  #add(row, lineKinds) {
    const day = this.#dayOf(row);
    const items = row.items.map(
      (text, index) =>
        new Line({
          day,
          slot: row.slot,
          index,
          text,
          kind: lineKinds.classify(text),
          place: this.lines.length + index,
        }),
    );
    day.slots.push({ slot: row.slot, items });
    this.lines.push(...items);
  }
  #dayOf(row) {
    const last = this.days[this.days.length - 1];
    if (last && last.k === row.dateKey) return last;
    const day = { m: row.month, d: row.day, k: row.dateKey, slots: [] };
    this.days.push(day);
    return day;
  }
}
