// js-yaml reads `date: 2009-04-21` as this: midnight UTC
const april18 = new Date("2009-04-18");
const april21 = new Date("2009-04-21");

export const storyBattle = {
  date: new Date("2009-04-09"),
  time: "Dark Hour",
  place: 0,
  kind: "tartarus",
  forced: true,
  text: "Story battle",
};

export const skipWeapons = {
  date: april21,
  time: "After school",
  place: 0,
  text: "Skip weapons, save money for the arcade",
};

export const stayAwake = {
  date: april21,
  time: "Afternoon",
  place: 0,
  kind: "school",
  stat: "Academics",
  text: "Stay awake in class",
};

export const reachFloor = {
  date: april21,
  time: "Dark Hour",
  place: 0,
  kind: "tartarus",
  text: "Reach floor 22",
};

export const haveThese = {
  date: april21,
  time: "Dark Hour",
  place: 4,
  kind: "persona",
  text: "Have these Personas (cards or fusion)",
  personas: ["Ara Mitama", "Omoikane", "Pixie", "Forneus"],
};

export const fuseThese = {
  date: april21,
  time: "Dark Hour",
  place: 5,
  kind: "fuse",
  text: "Fuse these Personas",
  personas: ["Jack Frost", "Omoikane"],
};

export const kazushi = {
  date: new Date("2009-04-24"),
  time: "After school",
  place: 0,
  kind: "social link",
  arcana: "Chariot",
  text: "Kazushi",
  rank: 2,
  answers: [2, "Any", "Any"],
};

export const bookworms = {
  date: new Date("2009-04-25"),
  time: "After school",
  place: 0,
  kind: "social link",
  arcana: "Hierophant",
  text: "Go into Bookworms, Strip Mall",
};

export const wildDuckBurger = {
  date: new Date("2009-04-28"),
  time: "Evening",
  place: 0,
  kind: "stat",
  stat: "Courage",
  text: "Wild Duck Burger",
  rank: 2,
};

// Times of day as schedule.yaml writes them, each holding its entries

export const evening = {
  date: april18,
  time: "Evening",
  entries: [{ kind: "stat", stat: "Courage", text: "Karaoke solo" }],
};

export const afternoon = {
  date: april21,
  time: "Afternoon",
  entries: [{ kind: "school", text: "Stay awake in class" }],
};

export const afterSchool = {
  date: april21,
  time: "After school",
  entries: [{ kind: "social link", arcana: "Chariot", text: "Kazushi" }],
};

export const darkHour = {
  date: april21,
  time: "Dark Hour",
  entries: [
    { kind: "tartarus", text: "Reach floor 22" },
    { kind: "tartarus", text: "Reach level 12" },
  ],
};

export const fusion = {
  date: april21,
  time: "Dark Hour",
  entries: [
    { kind: "fuse", text: "Fuse these Personas", personas: ["Jack Frost"] },
  ],
};
