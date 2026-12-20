import { LOCATION, SCHEDULE_TYPE, SOCIAL_STAT, TIME_OF_DAY } from "@constants";

// js-yaml reads `date: 2009-04-21` as `new Date("2009-04-21")`: midnight UTC

export const storyBattle = {
    date: new Date("2009-04-09"),
    time: TIME_OF_DAY.dark_hour,
    location: [LOCATION.tartarus],
    forced: true,
    text: "Story battle",
};

export const stayAwake = {
    date: new Date("2009-04-21"),
    time: TIME_OF_DAY.afternoon,
    type: SCHEDULE_TYPE.stat,
    stat: SOCIAL_STAT.academics,
    location: [LOCATION.school],
    text: "Stay awake in class",
};

export const buyWeapons = {
    date: new Date("2009-04-21"),
    time: TIME_OF_DAY.after_school,
    type: SCHEDULE_TYPE.warning,
    text: "Buy weapons after the arcade",
};

export const buyTakoyaki = {
    date: new Date("2009-04-21"),
    time: TIME_OF_DAY.after_school,
    location: ["strip mall", "octopia"],
    text: "Buy Weird Takoyaki",
};

export const reachFloor = {
    date: new Date("2009-04-21"),
    time: TIME_OF_DAY.dark_hour,
    location: [LOCATION.tartarus],
    text: "Reach floor 22",
};

export const reachLevel = {
    date: new Date("2009-04-21"),
    time: TIME_OF_DAY.dark_hour,
    location: [LOCATION.tartarus],
    text: "Reach level 12",
};

export const sellMaterials = {
    date: new Date("2009-04-22"),
    time: TIME_OF_DAY.evening,
    type: SCHEDULE_TYPE.money,
    text: "Sell all materials (under ¥40,000 total? reload)",
};

export const karaokeSolo = {
    date: new Date("2009-04-22"),
    time: TIME_OF_DAY.evening,
    type: SCHEDULE_TYPE.stat,
    stat: SOCIAL_STAT.courage,
    location: ["paulownia mall"],
    text: "Karaoke solo",
};

export const buyMadBull = {
    date: new Date("2009-04-23"),
    time: TIME_OF_DAY.evening,
    location: [LOCATION.dorm, "2f vending machine"],
    text: "Buy Mad Bull",
};

export const youreTheAnswer = {
    date: new Date("2009-04-25"),
    time: TIME_OF_DAY.evening,
    type: SCHEDULE_TYPE.stat,
    stat: SOCIAL_STAT.academics,
    location: ["arcade"],
    text: "You're the Answer",
};

export const wildDuckBurger = {
    date: new Date("2009-04-28"),
    time: TIME_OF_DAY.evening,
    type: SCHEDULE_TYPE.stat,
    stat: SOCIAL_STAT.courage,
    location: ["strip mall"],
    text: "Wild Duck Burger",
    rank: 2,
};

export const goToTartarus = {
    date: new Date("2009-05-06"),
    time: TIME_OF_DAY.evening,
    location: [LOCATION.tartarus],
    text: "Go to Tartarus",
};

export const storyEvent = {
    date: new Date("2009-04-18"),
    time: TIME_OF_DAY.evening,
    type: SCHEDULE_TYPE.social,
    arcana: "fool",
    forced: true,
    text: "Story event",
    rank: 1,
};

export const joinTrackTeam = {
    date: new Date("2009-04-23"),
    time: TIME_OF_DAY.after_school,
    type: SCHEDULE_TYPE.social,
    arcana: "chariot",
    text: "Join the track team",
    rank: 1,
};

export const yukoEvent = {
    date: new Date("2009-04-23"),
    time: TIME_OF_DAY.after_school,
    type: SCHEDULE_TYPE.social,
    arcana: "strength",
    text: "Yuko event",
    answers: [1, 1],
};

export const goIntoBookworms = {
    date: new Date("2009-04-25"),
    time: TIME_OF_DAY.after_school,
    type: SCHEDULE_TYPE.social,
    arcana: "hierophant",
    location: ["strip mall"],
    text: "Go into Bookworms",
};

export const oldCouple = {
    date: new Date("2009-04-26"),
    time: TIME_OF_DAY.daytime,
    type: SCHEDULE_TYPE.social,
    arcana: "hierophant",
    text: "Old couple",
    rank: 2,
    answers: [1, 1, "Any", "Any", "Any"],
};

export const joinStudentCouncil = {
    date: new Date("2009-04-27"),
    time: TIME_OF_DAY.after_school,
    type: SCHEDULE_TYPE.social,
    arcana: "emperor",
    location: ["faculty office"],
    text: "Join the student council, then enter the council room",
    rank: 1,
};

export const kazushi = {
    date: new Date("2009-04-28"),
    time: TIME_OF_DAY.after_school,
    type: SCHEDULE_TYPE.social,
    arcana: "chariot",
    text: "Kazushi",
    rank: 3,
    answers: [2, 1],
};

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
