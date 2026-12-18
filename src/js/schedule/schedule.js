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

const ScheduleSchema = z.strictObject({
  date: z.date().transform(localDay),
  time: z.enum(TIME_OF_DAY),
  location: LocationSchema.default([]),
  forced: z.boolean().default(false),
  text: z.string(),
});

export class Schedule {
  constructor(data) {
    this.date = data.date;
    this.timeOfDay = data.time;
    this.location = data.location;

    this.isForced = data.forced;
    this.text = data.text;
  }
}

const ActivitySchema = ScheduleSchema.extend({
  type: z.enum(SCHEDULE_TYPE).optional(),
});

export class Activity extends Schedule {
  constructor(data) {
    super(data);

    this.type = data.type;
  }

  static fromYAML(yaml) {
    return new Activity(ActivitySchema.parse(yaml));
  }
}

const WarningSchema = ScheduleSchema.extend({
  type: z.literal(SCHEDULE_TYPE.WARNING),
});

export class Warning extends Schedule {
  static fromYAML(yaml) {
    return new Warning(WarningSchema.parse(yaml));
  }
}

const StatBoostSchema = ScheduleSchema.extend({
  type: z.literal(SCHEDULE_TYPE.STAT),
  stat: z.enum(SOCIAL_STAT),
  rank: z.int().min(1).optional(),
});

export class StatBoost extends Schedule {
  constructor(data) {
    super(data);

    this.rank = data.rank;
    this.stat = data.stat;
  }

  static fromYAML(yaml) {
    return new StatBoost(StatBoostSchema.parse(yaml));
  }
}

const AnswerSchema = z.union([z.int().min(1), z.literal("Any")]);

const SocialLinkEventSchema = ScheduleSchema.extend({
  type: z.literal(SCHEDULE_TYPE.SOCIAL),
  arcana: z.string(),
  rank: z.int().min(1).max(10).optional(),
  answers: z.array(AnswerSchema).default([]),
});

export class SocialLinkEvent extends Schedule {
  constructor(data) {
    super(data);

    this.rank = data.rank;
    this.answers = data.answers;
    this.arcana = new Arcana(data.arcana);
  }

  static fromYAML(yaml) {
    return new SocialLinkEvent(SocialLinkEventSchema.parse(yaml));
  }
}

const PersonaGoalSchema = ScheduleSchema.extend({
  type: z.literal(SCHEDULE_TYPE.PERSONA),
  personas: z.array(z.string()),
  fuse: z.array(z.string()),
});

export class PersonaGoal extends Schedule {
  constructor(data, game) {
    super(data);

    this.fuse = data.fuse.map((name) => game.findPersona(name));
    this.personas = data.personas.map((name) => game.findPersona(name));
  }

  static fromYAML(yaml, game) {
    return new PersonaGoal(PersonaGoalSchema.parse(yaml), game);
  }
}
