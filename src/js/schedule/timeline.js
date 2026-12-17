import jsyaml from "js-yaml";

import scheduleYaml from "@data/schedule.yaml?raw";

import { TIME_OF_DAY } from "@constants";
import { Day } from "@js/schedule/day.js";
import { scheduleFromYAML } from "@js/schedule/schedule.js";

const DAY_ORDER = Object.values(TIME_OF_DAY);

const positionInDay = ({ timeOfDay }) => DAY_ORDER.indexOf(timeOfDay);

function inOrder(first, second) {
  const byDate = first.date - second.date;

  return byDate || positionInDay(first) - positionInDay(second);
}

export class Timeline {
  constructor(schedules) {
    this.schedules = schedules.toSorted(inOrder);
  }

  static fromYAML(yaml) {
    return new Timeline(yaml.flatMap(Timeline.#readEntries));
  }

  static #readEntries({ date, time, entries }) {
    return entries.map((entry, place) =>
      scheduleFromYAML({ ...entry, date, time, place }),
    );
  }

  get days() {
    const byDate = Map.groupBy(this.schedules, ({ date }) => date.getTime());

    return [...byDate.values()].map((schedules) => new Day(schedules));
  }

  schedulesBefore(moment) {
    const isBefore = (schedule) => inOrder(schedule, moment) < 0;

    return this.schedules.filter(isBefore);
  }
}

export const TIMELINE = Timeline.fromYAML(jsyaml.load(scheduleYaml));
