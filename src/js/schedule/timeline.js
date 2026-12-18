import { z } from "zod";

import { Day } from "@js/schedule/day.js";
import { Month } from "@js/schedule/month.js";
import { SCHEDULE_TYPE, TIME_OF_DAY } from "@constants";
import { Activity, SocialLinkEvent } from "@js/schedule/schedule.js";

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

const DateSchema = z.strictObject({
  date: z.date(),
  ...Object.fromEntries(timeKeys.map((key) => [key, EntriesSchema])),
});

export class Timeline {
  constructor(schedules) {
    this.schedules = schedules.toSorted(byDateTime);
  }

  static fromYAML(yaml) {
    return new Timeline(yaml.flatMap(Timeline.#readDate));
  }

  static #readDate(yaml) {
    const { date, ...times } = DateSchema.parse(yaml);
    const schedules = [];

    for (const [name, time] of Object.entries(TIME_OF_DAY)) {
      for (const entry of times[timeKey(name)]) {
        schedules.push(Timeline.#readEntry({ ...entry, date, time }));
      }
    }

    return schedules;
  }

  static #readEntry(entry) {
    if (entry.type === SCHEDULE_TYPE.SOCIAL) {
      return SocialLinkEvent.fromYAML(entry);
    }

    return Activity.fromYAML(entry);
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
