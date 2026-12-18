import { SCHEDULE_TYPE, SOCIAL_STAT, TIME_OF_DAY } from "@constants";

// js-yaml reads `date: 2009-04-21` as this: midnight UTC
const april18 = new Date("2009-04-18");
const april21 = new Date("2009-04-21");

export const storyBattle = {
  date: new Date("2009-04-09"),
  time: TIME_OF_DAY.DARK_HOUR,
  type: SCHEDULE_TYPE.TARTARUS,
  forced: true,
  text: "Story battle",
};

export const buyWeapons = {
  date: april21,
  time: TIME_OF_DAY.AFTER_SCHOOL,
  type: SCHEDULE_TYPE.WARNING,
  text: "Buy weapons after the arcade",
};

export const buyTakoyaki = {
  date: april21,
  time: TIME_OF_DAY.AFTER_SCHOOL,
  text: "Buy Weird Takoyaki at Octopia, Strip Mall",
};

export const stayAwake = {
  date: april21,
  time: TIME_OF_DAY.AFTERNOON,
  type: SCHEDULE_TYPE.SCHOOL,
  stat: SOCIAL_STAT.ACADEMICS,
  text: "Stay awake in class",
};

export const reachFloor = {
  date: april21,
  time: TIME_OF_DAY.DARK_HOUR,
  type: SCHEDULE_TYPE.TARTARUS,
  text: "Reach floor 22",
};

export const wildDuckBurger = {
  date: new Date("2009-04-28"),
  time: TIME_OF_DAY.EVENING,
  type: SCHEDULE_TYPE.STAT,
  stat: SOCIAL_STAT.COURAGE,
  text: "Wild Duck Burger",
  rank: 2,
};

export const youreTheAnswer = {
  date: new Date("2009-04-25"),
  time: TIME_OF_DAY.EVENING,
  type: SCHEDULE_TYPE.STAT,
  stat: SOCIAL_STAT.ACADEMICS,
  location: ["Arcade"],
  text: "You're the Answer",
};

export const buyMadBull = {
  date: new Date("2009-04-23"),
  time: TIME_OF_DAY.EVENING,
  location: ["Dorm", "2F vending machine"],
  text: "Buy Mad Bull",
};

// Times of day as schedule.yaml writes them, each holding its entries

export const evening = {
  date: april18,
  time: TIME_OF_DAY.EVENING,
  entries: [
    {
      type: SCHEDULE_TYPE.STAT,
      stat: SOCIAL_STAT.COURAGE,
      text: "Karaoke solo",
    },
  ],
};

export const afternoon = {
  date: april21,
  time: TIME_OF_DAY.AFTERNOON,
  entries: [{ type: SCHEDULE_TYPE.SCHOOL, text: "Stay awake in class" }],
};

export const darkHour = {
  date: april21,
  time: TIME_OF_DAY.DARK_HOUR,
  entries: [
    { type: SCHEDULE_TYPE.TARTARUS, text: "Reach floor 22" },
    { type: SCHEDULE_TYPE.TARTARUS, text: "Reach level 12" },
  ],
};

export const mayEvening = {
  date: new Date("2009-05-06"),
  time: TIME_OF_DAY.EVENING,
  entries: [{ type: SCHEDULE_TYPE.TARTARUS, text: "Go to Tartarus" }],
};
