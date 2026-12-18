import { z } from "zod";

import { SCHEDULE_TYPE, SOCIAL_STAT, TIME_OF_DAY } from "@constants";

// js-yaml reads 2009-04-21 as midnight UTC, and the game's days are local
function localDay(date) {
  return new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

const ScheduleSchema = z.strictObject({
  date: z.date().transform(localDay),
  time: z.enum(TIME_OF_DAY),
  forced: z.boolean().default(false),
  text: z.string(),
});

export class Schedule {
  constructor({ date, time, forced, text }) {
    this.date = date;
    this.timeOfDay = time;

    this.isForced = forced;
    this.text = text;
  }
}

// prettier-ignore
const ActivitySchema = ScheduleSchema.extend({
  type: z.enum(SCHEDULE_TYPE).optional(),
  stat: z.enum(SOCIAL_STAT).optional(),
  rank: z.int().min(1).optional(),
  location: z.array(z.string()).default([]),

}).refine(({ type, stat }) => type !== SCHEDULE_TYPE.STAT || stat, {
  error: "A stat entry names its stat",
});

export class Activity extends Schedule {
  constructor({ type, stat, rank, location, ...schedule }) {
    super(schedule);

    this.type = type;
    this.stat = stat;
    this.rank = rank;
    this.location = location;
  }

  static fromYAML(yaml) {
    return new Activity(ActivitySchema.parse(yaml));
  }
}
