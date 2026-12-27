import {
    ACTIVITY_TYPES,
    FLAG,
    JOB,
    LINKED_EPISODE,
    LOCATION,
    SOCIAL_STAT,
} from "@constants";

export const storyBattle = {
    story: true,
    location: LOCATION.tartarus,
    text: "Story battle",
};

export const stayAwake = {
    type: ACTIVITY_TYPES.STAT,
    stat: SOCIAL_STAT.academics,
    location: LOCATION.school,
    text: "Stay awake in class",
};

export const buyWeapons = {
    flags: [FLAG.warning],
    text: "Buy weapons after the arcade",
};

export const buyTakoyaki = {
    location: LOCATION["strip mall"],
    sub_location: "octopia",
    text: "Buy Weird Takoyaki",
};

export const reachFloor = {
    location: LOCATION.tartarus,
    text: "Reach floor 22",
};

export const reachLevel = {
    id: "4-21_level-12",
    location: LOCATION.tartarus,
    text: "Reach level 12",
};

export const sellMaterials = {
    flags: [FLAG.money],
    text: "Sell all materials (under ¥40,000 total? reload)",
};

export const karaokeSolo = {
    type: ACTIVITY_TYPES.STAT,
    stat: SOCIAL_STAT.courage,
    location: LOCATION["paulownia mall"],
    text: "Karaoke solo",
};

export const wildDuckBurger = {
    type: ACTIVITY_TYPES.STAT,
    stat: SOCIAL_STAT.courage,
    location: LOCATION["strip mall"],
    sub_location: "wild duck burger",
    text: "Eat a meal",
    rank: 2,
};

export const studyTogether = {
    type: ACTIVITY_TYPES.STAT,
    stat: SOCIAL_STAT.academics,
    flags: [FLAG.optional, FLAG.hangout],
    location: LOCATION.dorm,
    text: "Study together",
};

export const watchMovie = {
    flags: [FLAG.optional],
    location: LOCATION.dorm,
    text: "Watch a movie",
};

export const clearMenu = {
    type: ACTIVITY_TYPES.STAT,
    stat: SOCIAL_STAT.courage,
    location: "strip mall",
    text: "Clear the menu",
    trophy: "Clean Plate",
};

export const washDishes = {
    job: JOB.cafe,
    location: LOCATION["strip mall"],
};

export const findKey = {
    request: 7,
    location: LOCATION.school,
    text: "Find a lost key",
};

export const returnNotebook = {
    request: 8,
    flags: [FLAG.missable],
    location: LOCATION.school,
    text: "Return a lost notebook",
};

export const readRequests = {
    type: ACTIVITY_TYPES.REQUEST,
    text: "Read through the request list",
};

export const junpei = {
    character: LINKED_EPISODE.junpei,
    episode: 1,
};

export const junpeiEnding = {
    character: LINKED_EPISODE.junpei,
    episode: "ending",
};

export const goToTartarus = {
    location: LOCATION.tartarus,
    text: "Go to Tartarus",
};

export const kazushi = {
    type: ACTIVITY_TYPES.SOCIAL,
    arcana: "chariot",
    text: "Kazushi",
    rank: 3,
    answers: [2, 1],
};

export const practiceWithTeammate = {
    arcana: "strength",
    text: "Practice with a teammate",
    rank: 2,
    answer_branches: [
        [1, "Any"],
        [2, 1, "Any"],
    ],
};

export const streetMusician = {
    type: ACTIVITY_TYPES.SOCIAL,
    arcana: "magician",
    text: "Street musician",
    rank: 1,
    steps: ["Listen by the fountain", "Ask about the song", "Bring a coffee"],
};

export const foolStory = {
    type: ACTIVITY_TYPES.SOCIAL,
    arcana: "fool",
    story: true,
    text: "Story event",
};

export const foolRank1 = { ...foolStory, rank: 1 };

export const foolRank2 = { ...foolRank1, rank: 2 };

export const goIntoBookworms = {
    type: ACTIVITY_TYPES.SOCIAL,
    arcana: "hierophant",
    location: LOCATION["strip mall"],
    text: "Go into Bookworms",
};

export const havePixie = {
    personas: ["Pixie"],
};

export const havePixieAndNekomata = {
    personas: ["Pixie", "Nekomata"],
};

export const fuseOmoikane = {
    fusions: ["Jack Frost", "Omoikane"],
};

export const april21 = {
    date: new Date("2009-04-21"),
    afternoon: [stayAwake],
    dark_hour: [reachFloor, reachLevel],
};

export const april21WithPersonas = {
    ...april21,
    dark_hour: [reachFloor, reachLevel, havePixieAndNekomata],
};

export const april21WithFusions = {
    ...april21,
    dark_hour: [reachFloor, reachLevel, havePixieAndNekomata, fuseOmoikane],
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
