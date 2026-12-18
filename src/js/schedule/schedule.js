import { z } from "zod";

import { SCHEDULE_KIND, SOCIAL_STAT, TIME_OF_DAY } from "@constants";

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

const ActivitySchema = ScheduleSchema.extend({
  kind: z.enum(SCHEDULE_KIND).optional(),
  stat: z.enum(SOCIAL_STAT).optional(),
  rank: z.int().min(1).optional(),
  location: z.array(z.string()).default([]),
}).refine(({ kind, stat }) => kind !== SCHEDULE_KIND.STAT || stat, {
  error: "A stat entry names its stat",
});

export class Activity extends Schedule {
  constructor({ stat, rank, location, ...schedule }) {
    super(schedule);

    this.stat = stat;
    this.rank = rank;
    this.location = location;
  }

  static fromYAML(yaml) {
    return new Activity(ActivitySchema.parse(yaml));
  }
}
