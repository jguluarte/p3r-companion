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
  constructor(text, calendar) {
    const [date, slot, items] = text.split("|");
    const monthAndDay = date.match(/^(\d+)\/(\d+)$/);
    if (!monthAndDay) throw new UnreadableDate(date);
    if (!calendar.hasSlot(slot)) throw new UnknownSlot(slot);
    this.month = +monthAndDay[1];
    this.day = +monthAndDay[2];
    this.slot = slot;
    this.items = items.split(";").map((item) => item.trim());
    this.dateKey = calendar.dateKey(this.month, this.day);
    this.slotOrder = calendar.slotOrder(slot);
  }
}

class Line {
  constructor({ day, slot, index, text, kind, place }) {
    this.id = `${day.month}-${day.day}-${slot}-${index}`;
    this.text = text;
    this.day = day;
    this.slot = slot;
    this.kind = kind;
    this.place = place;
  }
  subLineId(step) {
    return `${this.id}~${step}`;
  }
}

export class Schedule {
  days = [];
  lines = [];
  constructor(text, calendar, lineKinds) {
    const rows = text
      .trim()
      .split("\n")
      .map((row) => new Row(row, calendar));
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
    if (last && last.key === row.dateKey) return last;
    const day = {
      month: row.month,
      day: row.day,
      key: row.dateKey,
      slots: [],
    };
    this.days.push(day);
    return day;
  }
}
