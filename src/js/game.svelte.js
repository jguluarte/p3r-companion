import { SvelteSet } from "svelte/reactivity";

import { Save } from "@js/save.js";
import { TIME_OF_DAY } from "@constants";

const NEW_GAME_STARTS = {
  date: new Date(2009, 3, 18),
  timeOfDay: TIME_OF_DAY.EVENING,
};

export class Game {
  #checkedOff;

  #nextSchedule = $derived(
    this.timeline.schedules.find((schedule) => !this.isCheckedOff(schedule)),
  );

  #schedulesBehind = $derived.by(() => {
    const { schedules } = this.timeline;
    const next = schedules.indexOf(this.#nextSchedule);

    return new Set(this.isAllCheckedOff ? schedules : schedules.slice(0, next));
  });

  constructor(timeline, checkedOff) {
    this.timeline = timeline;
    this.#checkedOff = new SvelteSet(checkedOff);
  }

  static newGame(timeline) {
    const schedules = timeline.schedulesBefore(NEW_GAME_STARTS);
    const checkedOff = schedules.map((schedule) => schedule.id);

    return new Game(timeline, checkedOff);
  }

  get date() {
    return this.#nextSchedule?.date;
  }

  get timeOfDay() {
    return this.#nextSchedule?.timeOfDay;
  }

  get isAllCheckedOff() {
    return !this.#nextSchedule;
  }

  get progress() {
    const { schedules } = this.timeline;

    return schedules.filter(this.isCheckedOff).length / schedules.length;
  }

  isToday = (day) => day.schedules.includes(this.#nextSchedule);
  isBehind = (schedule) => this.#schedulesBehind.has(schedule);

  isCheckedOff = (schedule) => this.#checkedOff.has(schedule.id);

  checkOff = (schedule) => {
    this.#checkedOff.add(schedule.id);

    Save.write(this.#checkedOff);
  };

  uncheck = (schedule) => {
    schedule.ids.forEach((id) => this.#checkedOff.delete(id));

    Save.write(this.#checkedOff);
  };

  isPersonaCheckedOff = (checklist, persona) => {
    const id = checklist.idOf(persona);

    return this.isCheckedOff(checklist) || this.#checkedOff.has(id);
  };

  checkOffPersona = (checklist, persona) => {
    const isCheckedOffHere = (other) => {
      return this.isPersonaCheckedOff(checklist, other);
    };

    this.#checkedOff.add(checklist.idOf(persona));

    if (checklist.personas.every(isCheckedOffHere)) {
      this.#checkedOff.add(checklist.id);
    }

    Save.write(this.#checkedOff);
  };

  uncheckPersona = (checklist, persona) => {
    if (this.isCheckedOff(checklist)) {
      checklist.ids.forEach((id) => this.#checkedOff.add(id));
    }

    this.#checkedOff.delete(checklist.id);
    this.#checkedOff.delete(checklist.idOf(persona));

    Save.write(this.#checkedOff);
  };

  copy() {
    return new Game(this.timeline, this.#checkedOff);
  }
}
