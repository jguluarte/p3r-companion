import { z } from "zod";

import { Arcana } from "@js/arcana/arcana.js";
import { SCHEDULE_TYPE, SOCIAL_STAT, TIME_OF_DAY } from "@constants";

// js-yaml reads 2009-04-21 as midnight UTC, and the game's days are local
function localDay(date) {
  return new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

const LocationSchema = z.union([
  z.string().transform((place) => [place]),
  z.array(z.string()),
]);

const ArcanaSchema = z.string().transform((name) => new Arcana(name));
const AnswerSchema = z.union([z.int().min(1), z.literal("Any")]);

const ActivitySchema = z.strictObject({
  date: z.date().transform(localDay),
  time: z.enum(TIME_OF_DAY),

  text: z.string(),
  forced: z.boolean().default(false),
  warning: z.boolean().default(false),
  location: LocationSchema.default([]),

  arcana: ArcanaSchema.optional(),
  stat: z.enum(SOCIAL_STAT).optional(),
  type: z.enum(SCHEDULE_TYPE).optional(),
  rank: z.int().min(1).max(10).optional(),
  answers: z.array(AnswerSchema).default([]),
});

export class Activity {
  constructor(data) {
    this.date = data.date;
    this.timeOfDay = data.time;

    this.text = data.text;
    this.isForced = data.forced;
    this.isWarning = data.warning;
    this.location = data.location;

    this.rank = data.rank;
    this.stat = data.stat;
    this.type = data.type;
    this.arcana = data.arcana;
    this.answers = data.answers;
  }

  static fromYAML(yaml) {
    return new Activity(ActivitySchema.parse(yaml));
  }
}
