import { Game } from "@js/game.svelte.js";
import { jackFrost, pixie } from "@js/persona/test/fixtures.js";
import { LOCATION, SCHEDULE_TYPE, SOCIAL_STAT, TIME_OF_DAY } from "@constants";

// js-yaml reads `date: 2009-04-21` as `new Date("2009-04-21")`: midnight UTC

export const storyBattle = {
  date: new Date("2009-04-09"),
  time: TIME_OF_DAY.DARK_HOUR,
  location: [LOCATION.TARTARUS],
  forced: true,
  text: "Story battle",
};

export const stayAwake = {
  date: new Date("2009-04-21"),
  time: TIME_OF_DAY.AFTERNOON,
  type: SCHEDULE_TYPE.STAT,
  stat: SOCIAL_STAT.ACADEMICS,
  location: [LOCATION.SCHOOL],
  text: "Stay awake in class",
};

export const buyWeapons = {
  date: new Date("2009-04-21"),
  time: TIME_OF_DAY.AFTER_SCHOOL,
  type: SCHEDULE_TYPE.WARNING,
  text: "Buy weapons after the arcade",
};

export const reachFloor = {
  date: new Date("2009-04-21"),
  time: TIME_OF_DAY.DARK_HOUR,
  location: [LOCATION.TARTARUS],
  text: "Reach floor 22",
};

export const reachLevel = {
  date: new Date("2009-04-21"),
  time: TIME_OF_DAY.DARK_HOUR,
  location: [LOCATION.TARTARUS],
  text: "Reach level 12",
};

export const sellMaterials = {
  date: new Date("2009-04-22"),
  time: TIME_OF_DAY.EVENING,
  type: SCHEDULE_TYPE.MONEY,
  text: "Sell all materials (under ¥40,000 total? reload)",
};

export const karaokeSolo = {
  date: new Date("2009-04-22"),
  time: TIME_OF_DAY.EVENING,
  type: SCHEDULE_TYPE.STAT,
  stat: SOCIAL_STAT.COURAGE,
  location: ["Paulownia Mall"],
  text: "Karaoke solo",
};

export const buyMadBull = {
  date: new Date("2009-04-23"),
  time: TIME_OF_DAY.EVENING,
  location: [LOCATION.DORM, "2F vending machine"],
  text: "Buy Mad Bull",
};

export const youreTheAnswer = {
  date: new Date("2009-04-25"),
  time: TIME_OF_DAY.EVENING,
  type: SCHEDULE_TYPE.STAT,
  stat: SOCIAL_STAT.ACADEMICS,
  location: ["Arcade"],
  text: "You're the Answer",
};

export const wildDuckBurger = {
  date: new Date("2009-04-28"),
  time: TIME_OF_DAY.EVENING,
  type: SCHEDULE_TYPE.STAT,
  stat: SOCIAL_STAT.COURAGE,
  location: ["Strip Mall"],
  text: "Wild Duck Burger",
  rank: 2,
};

export const goToTartarus = {
  date: new Date("2009-05-06"),
  time: TIME_OF_DAY.EVENING,
  location: [LOCATION.TARTARUS],
  text: "Go to Tartarus",
};

export const storyEvent = {
  date: new Date("2009-04-18"),
  time: TIME_OF_DAY.EVENING,
  type: SCHEDULE_TYPE.SOCIAL,
  arcana: "Fool",
  forced: true,
  text: "Story event",
  rank: 1,
};

export const joinTrackTeam = {
  date: new Date("2009-04-23"),
  time: TIME_OF_DAY.AFTER_SCHOOL,
  type: SCHEDULE_TYPE.SOCIAL,
  arcana: "Chariot",
  text: "Join the track team",
  rank: 1,
};

export const yukoEvent = {
  date: new Date("2009-04-23"),
  time: TIME_OF_DAY.AFTER_SCHOOL,
  type: SCHEDULE_TYPE.SOCIAL,
  arcana: "Strength",
  text: "Yuko event",
  answers: [1, 1],
};

export const goIntoBookworms = {
  date: new Date("2009-04-25"),
  time: TIME_OF_DAY.AFTER_SCHOOL,
  type: SCHEDULE_TYPE.SOCIAL,
  arcana: "Hierophant",
  location: ["Strip Mall"],
  text: "Go into Bookworms",
};

export const oldCouple = {
  date: new Date("2009-04-26"),
  time: TIME_OF_DAY.DAYTIME,
  type: SCHEDULE_TYPE.SOCIAL,
  arcana: "Hierophant",
  text: "Old couple",
  rank: 2,
  answers: [1, 1, "Any", "Any", "Any"],
};

export const joinStudentCouncil = {
  date: new Date("2009-04-27"),
  time: TIME_OF_DAY.AFTER_SCHOOL,
  type: SCHEDULE_TYPE.SOCIAL,
  arcana: "Emperor",
  location: ["Faculty office"],
  text: "Join the student council, then enter the council room",
  rank: 1,
};

export const kazushi = {
  date: new Date("2009-04-28"),
  time: TIME_OF_DAY.AFTER_SCHOOL,
  type: SCHEDULE_TYPE.SOCIAL,
  arcana: "Chariot",
  text: "Kazushi",
  rank: 3,
  answers: [2, 1],
};

export const haveThesePersonas = {
  date: new Date("2009-04-21"),
  time: TIME_OF_DAY.DARK_HOUR,
  type: SCHEDULE_TYPE.PERSONA,
  text: "Have these Personas (cards or fusion)",
  personas: [pixie.name],
  fuse: [jackFrost.name],
};

export const game = new Game([pixie, jackFrost]);

// An entry as schedule.yaml writes it, under its date and time of day
function entry({ date, time, ...yaml }) {
  return yaml;
}

export const april21 = {
  date: new Date("2009-04-21"),
  afternoon: [entry(stayAwake)],
  dark_hour: [entry(reachFloor), entry(reachLevel)],
};

export const april22 = {
  date: new Date("2009-04-22"),
  evening: [entry(karaokeSolo)],
};

export const april28 = {
  date: new Date("2009-04-28"),
  after_school: [entry(kazushi)],
};

export const may6 = {
  date: new Date("2009-05-06"),
  evening: [entry(goToTartarus)],
};

export const buyWeaponsDay = {
  date: new Date("2009-04-21"),
  after_school: [entry(buyWeapons)],
};

export const personaGoalDay = {
  date: new Date("2009-04-21"),
  dark_hour: [entry(haveThesePersonas)],
};

export const sellMaterialsDay = {
  date: new Date("2009-04-22"),
  evening: [entry(sellMaterials)],
};
