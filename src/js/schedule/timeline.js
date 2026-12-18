import { Day } from "@js/schedule/day.js";
import { Month } from "@js/schedule/month.js";
import { UnknownTimeOfDay } from "@js/time-of-day.js";
import { SCHEDULE_TYPE, TIME_OF_DAY } from "@constants";
import { Activity, SocialLinkEvent } from "@js/schedule/schedule.js";

const DAY_ORDER = Object.values(TIME_OF_DAY);

const positionInDay = ({ timeOfDay }) => DAY_ORDER.indexOf(timeOfDay);

function byDateTime(first, second) {
  const dateOrder = first.date - second.date;
  const timeOrder = positionInDay(first) - positionInDay(second);

  return dateOrder || timeOrder;
}

export class Timeline {
  constructor(schedules) {
    this.schedules = schedules.toSorted(byDateTime);
  }

  static fromYAML(yaml) {
    const entries = yaml.flatMap(Timeline.#entriesOf);

    return new Timeline(entries.map(Timeline.#readEntry));
  }

  static #entriesOf({ date, ...times }) {
    return Object.entries(times).flatMap(([key, entries]) => {
      const time = Timeline.#timeOfDay(key);

      return entries.map((entry) => ({ ...entry, date, time }));
    });
  }

  static #timeOfDay(key) {
    const time = TIME_OF_DAY[key.toUpperCase()];

    if (!time) throw new UnknownTimeOfDay(key);

    return time;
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
