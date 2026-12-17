export const orpheus = {
  name: "Orpheus",
  arcana: "Fool",
  level: 1,
  origin: "normal",
  stats: { strength: 2, magic: 2, endurance: 2, agility: 3, luck: 2 },
  affinities: { fire: "resist", elec: "weak", dark: "weak" },
  skills: [
    { skill: "Agi", level: 1 },
    { skill: "Dia", level: 3 },
  ],
  theurgy: "Cadenza",
};

export const pixie = {
  name: "Pixie",
  arcana: "Lovers",
  level: 2,
  origin: "normal",
  stats: { strength: 2, magic: 2, endurance: 2, agility: 4, luck: 3 },
  affinities: { ice: "weak", elec: "resist" },
  skills: [
    { skill: "Dia", level: 2 },
    { skill: "Zio", level: 4 },
  ],
};

export const nekomata = {
  name: "Nekomata",
  arcana: "Magician",
  level: 3,
  origin: "normal",
  stats: { strength: 4, magic: 4, endurance: 2, agility: 5, luck: 2 },
  affinities: { elec: "weak", wind: "resist" },
  skills: [
    { skill: "Agi", level: 3 },
    { skill: "Maragi", level: 8 },
  ],
};

export const jackFrost = {
  name: "Jack Frost",
  arcana: "Magician",
  level: 8,
  origin: "normal",
  heart_item: "Frost Cap",
  stats: { strength: 5, magic: 9, endurance: 8, agility: 6, luck: 4 },
  affinities: { fire: "weak", ice: "null" },
  skills: [
    { skill: "Bufu", level: 8 },
    { skill: "Mabufu", level: 10 },
  ],
  theurgy: "Jack Brothers",
};

export const blackFrost = {
  name: "Black Frost",
  arcana: "Fool",
  level: 37,
  origin: "special",
  stats: { strength: 22, magic: 34, endurance: 23, agility: 25, luck: 20 },
  affinities: { fire: "null", ice: "drain", light: "weak", dark: "repel" },
  skills: [{ skill: "Bufula", level: 37 }],
};

export const arsene = {
  name: "Arsene",
  arcana: "Fool",
  level: 23,
  dlc: "p5r-1",
  stats: { strength: 17, magic: 17, endurance: 14, agility: 18, luck: 11 },
  affinities: { light: "weak", dark: "resist" },
  skills: [{ skill: "Eiga", level: 23 }],
};
