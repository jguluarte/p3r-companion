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

export class Timeline {
  constructor(schedules) {
    this.schedules = schedules.toSorted(byDateTime);
  }

  static fromYAML(yaml) {
    return new Timeline(yaml.flatMap(Timeline.#readEntries));
  }

  static #readEntries({ date, time, entries }) {
    // prettier-ignore
    return entries.map(
        (entry) => Timeline.#readEntry({ ...entry, date, time }) );
  }

  static #readEntry(entry) {
    if (entry.type === SCHEDULE_TYPE.SOCIAL_LINK) {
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
