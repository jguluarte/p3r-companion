import { z } from "zod";

import { SOCIAL_STAT, TIME_OF_DAY } from "@constants";

export const KIND = Object.freeze({
  STAT: "stat",
  DORM: "dorm",
  MONEY: "money",
  SCHOOL: "school",
  TARTARUS: "tartarus",
});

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
  constructor({ date, time, kind, forced, text }) {
    this.date = date;
    this.timeOfDay = time;

    this.kind = kind;
    this.isForced = forced;
    this.text = text;
  }
}

const ActivityKind = z.enum([
  KIND.STAT,
  KIND.DORM,
  KIND.MONEY,
  KIND.SCHOOL,
  KIND.TARTARUS,
]);

const ActivitySchema = ScheduleSchema.extend({
  kind: ActivityKind.optional(),
  stat: z.enum(SOCIAL_STAT).optional(),
  rank: z.int().min(1).optional(),
}).refine(({ kind, stat }) => kind !== KIND.STAT || stat, {
  error: "A stat entry names its stat",
});

export class Activity extends Schedule {
  constructor({ stat, rank, ...schedule }) {
    super(schedule);

    this.stat = stat;
    this.rank = rank;
  }

  static fromYAML(yaml) {
    return new Activity(ActivitySchema.parse(yaml));
  }
}

export function scheduleFromYAML(yaml) {
  return Activity.fromYAML(yaml);
}
