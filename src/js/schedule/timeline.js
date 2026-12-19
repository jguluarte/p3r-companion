import { z } from "zod";

import { TIME_OF_DAY } from "@constants";
import { Day } from "@js/schedule/day.js";
import { Month } from "@js/schedule/month.js";
import { Activity } from "@js/schedule/schedule.js";

const DAY_ORDER = Object.values(TIME_OF_DAY);

const positionInDay = ({ timeOfDay }) => DAY_ORDER.indexOf(timeOfDay);

function byDateTime(first, second) {
  const dateOrder = first.date - second.date;
  const timeOrder = positionInDay(first) - positionInDay(second);

  return dateOrder || timeOrder;
}

const timeKey = (name) => name.toLowerCase();

const timeKeys = Object.keys(TIME_OF_DAY).map(timeKey);
const EntriesSchema = z.array(z.looseObject({})).default([]);

const DaySchema = z.strictObject({
  date: z.date(),
  ...Object.fromEntries(timeKeys.map((key) => [key, EntriesSchema])),
});

export class Timeline {
  constructor(schedules) {
    this.schedules = schedules.toSorted(byDateTime);
  }

  static fromYAML(yaml) {
    return new Timeline(yaml.flatMap(Timeline.#parseDay));
  }

  static #parseDay(day) {
    const { date, ...times } = DaySchema.parse(day);
    const schedules = [];

    for (const [name, time] of Object.entries(TIME_OF_DAY)) {
      for (const activity of times[timeKey(name)]) {
        schedules.push(Activity.fromYAML({ ...activity, date, time }));
      }
    }

    return schedules;
  }

  get days() {
    const byDate = Map.groupBy(this.schedules, ({ date }) => date.getTime());

    return [...byDate.values()].map((schedules) => new Day(schedules));
  }

  get months() {
    const byMonth = Map.groupBy(this.days, ({ date }) => date.getMonth());

    return [...byMonth.values()].map((days) => new Month(days));
  }
}
