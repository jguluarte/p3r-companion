import {
    ACTIVITY_TYPES,
    LOCATION,
    SCHEDULE_TYPE,
    SOCIAL_STAT,
} from "@constants";

export const storyBattle = {
    id: "2009-04-09_dark_hour_battle",
    story: true,
    location: LOCATION.tartarus,
    text: "Story battle",
};

export const stayAwake = {
    id: "2009-04-21_afternoon_stat",
    type: ACTIVITY_TYPES.STAT,
    stat: SOCIAL_STAT.academics,
    location: LOCATION.school,
    text: "Stay awake in class",
};

export const buyWeapons = {
    id: "2009-04-21_after_school_warning",
    type: SCHEDULE_TYPE.warning,
    text: "Buy weapons after the arcade",
};

export const buyTakoyaki = {
    id: "2009-04-21_after_school_takoyaki",
    location: "strip mall",
    sub_location: "octopia",
    text: "Buy Weird Takoyaki",
};

export const reachFloor = {
    id: "2009-04-21_dark_hour_floor",
    location: LOCATION.tartarus,
    text: "Reach floor 22",
};

export const reachLevel = {
    id: "2009-04-21_dark_hour_level",
    location: LOCATION.tartarus,
    text: "Reach level 12",
};

export const sellMaterials = {
    id: "2009-04-22_evening_money",
    type: SCHEDULE_TYPE.money,
    text: "Sell all materials (under ¥40,000 total? reload)",
};

export const karaokeSolo = {
    id: "2009-04-22_evening_stat",
    type: ACTIVITY_TYPES.STAT,
    stat: SOCIAL_STAT.courage,
    location: "paulownia mall",
    text: "Karaoke solo",
};

export const wildDuckBurger = {
    id: "2009-04-28_evening_stat",
    type: ACTIVITY_TYPES.STAT,
    stat: SOCIAL_STAT.courage,
    location: "strip mall",
    text: "Wild Duck Burger",
    rank: 2,
};

export const goToTartarus = {
    id: "2009-04-21_evening_tartarus",
    location: LOCATION.tartarus,
    text: "Go to Tartarus",
};

export const kazushi = {
    id: "2009-04-28_after_school_social_chariot",
    type: ACTIVITY_TYPES.SOCIAL,
    arcana: "chariot",
    text: "Kazushi",
    rank: 3,
    activities: [{ answers: [2, 1] }],
};

export const goIntoBookworms = {
    id: "2009-04-25_after_school_social_bookworms",
    type: ACTIVITY_TYPES.SOCIAL,
    arcana: "hierophant",
    location: "strip mall",
    text: "Go into Bookworms",
};

export const velvetRoomPrep = {
    id: "2009-04-21_dark_hour_persona",
    personas: ["Pixie", "Angel"],
    fusions: ["Jack Frost", "Omoikane"],
};

export const pixieEarlier = {
    id: "2009-04-20_dark_hour_persona",
    personas: ["Pixie"],
};

export const pixieLater = {
    id: "2009-05-06_dark_hour_persona",
    personas: ["Pixie"],
};

export const april21 = {
    date: new Date("2009-04-21"),
    afternoon: [stayAwake],
    dark_hour: [reachFloor, reachLevel],
};

export const april22 = {
    date: new Date("2009-04-22"),
    evening: [karaokeSolo],
};

export const april28 = {
    date: new Date("2009-04-28"),
    after_school: [kazushi],
};

export const may6 = {
    date: new Date("2009-05-06"),
    evening: [goToTartarus],
};
