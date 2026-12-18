import { z } from "zod";

import { Arcana } from "@js/arcana/arcana.js";
import { SCHEDULE_TYPE, SOCIAL_STAT, TIME_OF_DAY } from "@constants";

// js-yaml reads 2009-04-21 as midnight UTC, and the game's days are local
function localDay(date) {
  return new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

const ScheduleSchema = z.strictObject({
  date: z.date().transform(localDay),
  time: z.enum(TIME_OF_DAY),
  location: z.array(z.string()).default([]),
  forced: z.boolean().default(false),
  text: z.string(),
});

export class Schedule {
  constructor({ date, time, location, forced, text }) {
    this.date = date;
    this.timeOfDay = time;
    this.location = location;

    this.isForced = forced;
    this.text = text;
  }
}

// prettier-ignore
const ActivitySchema = ScheduleSchema.extend({
  type: z.enum(SCHEDULE_TYPE).optional(),
  stat: z.enum(SOCIAL_STAT).optional(),
  rank: z.int().min(1).optional(),

}).refine(({ type, stat }) => type !== SCHEDULE_TYPE.STAT || stat, {
  error: "A stat entry names its stat",
});

export class Activity extends Schedule {
  constructor({ rank, stat, type, ...schedule }) {
    super(schedule);

    this.rank = rank;
    this.stat = stat;
    this.type = type;
  }

  static fromYAML(yaml) {
    return new Activity(ActivitySchema.parse(yaml));
  }
}

const PickSchema = z.union([z.int().min(1), z.literal("Any")]);

const SocialLinkEventSchema = ScheduleSchema.extend({
  type: z.literal(SCHEDULE_TYPE.SOCIAL_LINK),
  arcana: z.string(),
  rank: z.int().min(1).max(10).optional(),
  picks: z.array(PickSchema).default([]),
});

export class SocialLinkEvent extends Schedule {
  constructor({ rank, type, picks, arcana, ...schedule }) {
    super(schedule);

    this.rank = rank;
    this.type = type;
    this.picks = picks;
    this.arcana = new Arcana(arcana);
  }

  static fromYAML(yaml) {
    return new SocialLinkEvent(SocialLinkEventSchema.parse(yaml));
  }
}
