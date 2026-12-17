import { SCHEDULE_KIND, SOCIAL_STAT, TIME_OF_DAY } from "@constants";

// js-yaml reads `date: 2009-04-21` as this: midnight UTC
const april18 = new Date("2009-04-18");
const april21 = new Date("2009-04-21");

export const storyBattle = {
  date: new Date("2009-04-09"),
  time: TIME_OF_DAY.DARK_HOUR,
  kind: SCHEDULE_KIND.TARTARUS,
  forced: true,
  text: "Story battle",
};

export const skipWeapons = {
  date: april21,
  time: TIME_OF_DAY.AFTER_SCHOOL,
  text: "Skip weapons, save money for the arcade",
};

export const stayAwake = {
  date: april21,
  time: TIME_OF_DAY.AFTERNOON,
  kind: SCHEDULE_KIND.SCHOOL,
  stat: SOCIAL_STAT.ACADEMICS,
  text: "Stay awake in class",
};

export const reachFloor = {
  date: april21,
  time: TIME_OF_DAY.DARK_HOUR,
  kind: SCHEDULE_KIND.TARTARUS,
  text: "Reach floor 22",
};

export const wildDuckBurger = {
  date: new Date("2009-04-28"),
  time: TIME_OF_DAY.EVENING,
  kind: SCHEDULE_KIND.STAT,
  stat: SOCIAL_STAT.COURAGE,
  text: "Wild Duck Burger",
  rank: 2,
};

// Times of day as schedule.yaml writes them, each holding its entries

export const evening = {
  date: april18,
  time: TIME_OF_DAY.EVENING,
  entries: [
    {
      kind: SCHEDULE_KIND.STAT,
      stat: SOCIAL_STAT.COURAGE,
      text: "Karaoke solo",
    },
  ],
};

export const afternoon = {
  date: april21,
  time: TIME_OF_DAY.AFTERNOON,
  entries: [{ kind: SCHEDULE_KIND.SCHOOL, text: "Stay awake in class" }],
};

export const darkHour = {
  date: april21,
  time: TIME_OF_DAY.DARK_HOUR,
  entries: [
    { kind: SCHEDULE_KIND.TARTARUS, text: "Reach floor 22" },
    { kind: SCHEDULE_KIND.TARTARUS, text: "Reach level 12" },
  ],
};
