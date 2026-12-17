import { z } from "zod";

import { arcanaNamed } from "@js/arcana/arcana.js";
import { personaNamed } from "@js/persona/persona.js";
import { SOCIAL_STAT, TIME_OF_DAY } from "@constants";

export const KIND = Object.freeze({
  STAT: "stat",
  DORM: "dorm",
  MONEY: "money",
  SCHOOL: "school",
  TARTARUS: "tartarus",

  SOCIAL_LINK: "social link",

  FUSE: "fuse",
  PERSONA: "persona",
});

// js-yaml reads 2009-04-21 as midnight UTC, and the game's days are local
function localDay(date) {
  return new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

const ABBREVIATION_OF_TIME = Object.freeze({
  [TIME_OF_DAY.EARLY_MORNING]: "EM",
  [TIME_OF_DAY.MORNING]: "M",
  [TIME_OF_DAY.LUNCH]: "L",
  [TIME_OF_DAY.AFTERNOON]: "A",
  [TIME_OF_DAY.DAYTIME]: "D",
  [TIME_OF_DAY.AFTER_SCHOOL]: "AS",
  [TIME_OF_DAY.EVENING]: "E",
  [TIME_OF_DAY.DARK_HOUR]: "DH",
});

function entryId({ date, time, place }) {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const timeOfDay = ABBREVIATION_OF_TIME[time];

  return `${month}-${day}-${timeOfDay}-${place}`;
}

const ScheduleSchema = z.strictObject({
  date: z.date().transform(localDay),
  time: z.enum(TIME_OF_DAY),
  place: z.int().min(0),
  forced: z.boolean().default(false),
  text: z.string(),
});

export class Schedule {
  constructor({ date, time, place, kind, forced, text }) {
    this.id = entryId({ date, time, place });

    this.date = date;
    this.timeOfDay = time;

    this.kind = kind;
    this.isForced = forced;
    this.text = text;
  }

  get ids() {
    return [this.id];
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

const Answer = z.union([z.int().min(1), z.literal("Any")]);

const SocialLinkSchema = ScheduleSchema.extend({
  kind: z.literal(KIND.SOCIAL_LINK),
  arcana: z.string().transform(arcanaNamed),

  rank: z.int().min(1).max(10).optional(),
  answers: z.array(Answer).optional(),
});

export class SocialLinkEvent extends Schedule {
  constructor({ arcana, rank, answers, ...schedule }) {
    super(schedule);

    this.arcana = arcana;
    this.rank = rank;
    this.answers = answers;
  }

  static fromYAML(yaml) {
    return new SocialLinkEvent(SocialLinkSchema.parse(yaml));
  }
}

const PersonaChecklistSchema = ScheduleSchema.extend({
  kind: z.enum([KIND.FUSE, KIND.PERSONA]),
  personas: z.array(z.string().transform(personaNamed)).min(1),
});

export class PersonaChecklist extends Schedule {
  constructor({ personas, ...schedule }) {
    super(schedule);

    this.personas = personas;
  }

  static fromYAML(yaml) {
    return new PersonaChecklist(PersonaChecklistSchema.parse(yaml));
  }

  idOf = (persona) => {
    const place = this.personas.indexOf(persona);

    return `${this.id}~${place}`;
  };

  get ids() {
    return [this.id, ...this.personas.map(this.idOf)];
  }
}

const SCHEDULE_OF_KIND = {
  [KIND.SOCIAL_LINK]: SocialLinkEvent,
  [KIND.PERSONA]: PersonaChecklist,
  [KIND.FUSE]: PersonaChecklist,
};

export function scheduleFromYAML(yaml) {
  return (SCHEDULE_OF_KIND[yaml.kind] ?? Activity).fromYAML(yaml);
}
