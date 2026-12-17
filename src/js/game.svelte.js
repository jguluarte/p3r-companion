import { SvelteMap, SvelteSet } from "svelte/reactivity";

import { TIME_OF_DAY } from "@constants";

const NEW_GAME_STARTS = {
  date: new Date(2009, 3, 18),
  timeOfDay: TIME_OF_DAY.EVENING,
};

export class Game {
  #checkedOff = new SvelteSet();
  #personasCheckedOff = new SvelteMap();

  #nextSchedule = $derived(
    this.timeline.schedules.find((schedule) => !this.isCheckedOff(schedule)),
  );

  #schedulesBehind = $derived.by(() => {
    const { schedules } = this.timeline;
    const next = schedules.indexOf(this.#nextSchedule);

    return new Set(this.isAllCheckedOff ? schedules : schedules.slice(0, next));
  });

  constructor(timeline) {
    this.timeline = timeline;

    timeline.schedulesBefore(NEW_GAME_STARTS).forEach(this.checkOff);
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
    return this.#checkedOff.size / this.timeline.schedules.length;
  }

  isToday = (day) => day.schedules.includes(this.#nextSchedule);
  isBehind = (schedule) => this.#schedulesBehind.has(schedule);

  isCheckedOff = (schedule) => this.#checkedOff.has(schedule);
  checkOff = (schedule) => this.#checkedOff.add(schedule);

  uncheck = (schedule) => {
    this.#checkedOff.delete(schedule);
    this.#personasCheckedOff.delete(schedule);
  };

  isPersonaCheckedOff = (checklist, persona) => {
    return this.#personasCheckedOffOn(checklist).has(persona);
  };

  checkOffPersona = (checklist, persona) => {
    const personas = this.#personasCheckedOffOn(checklist).add(persona);
    const isLast = personas.size === checklist.personas.length;

    this.#personasCheckedOff.set(checklist, personas);

    if (isLast) this.checkOff(checklist);
  };

  uncheckPersona = (checklist, persona) => {
    const personas = this.#personasCheckedOffOn(checklist);

    personas.delete(persona);
    this.#personasCheckedOff.set(checklist, personas);

    this.#checkedOff.delete(checklist);
  };

  copy() {
    const copy = new Game(this.timeline);

    copy.#checkedOff = new SvelteSet(this.#checkedOff);
    copy.#personasCheckedOff = new SvelteMap(this.#personasCheckedOff);

    return copy;
  }

  #personasCheckedOffOn = (checklist) => {
    const everyPersona = checklist.personas;
    const oneAtATime = this.#personasCheckedOff.get(checklist);

    return new Set(this.isCheckedOff(checklist) ? everyPersona : oneAtATime);
  };
}
