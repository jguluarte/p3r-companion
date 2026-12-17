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

export const slime = {
  name: "Slime",
  arcana: "Fool",
  level: 12,
  origin: "normal",
  stats: { strength: 10, magic: 6, endurance: 14, agility: 6, luck: 7 },
  affinities: { fire: "weak", wind: "weak", dark: "resist" },
  skills: [{ skill: "Bash", level: 12 }],
};

export const jackOLantern = {
  name: "Jack-o'-Lantern",
  arcana: "Magician",
  level: 15,
  origin: "normal",
  stats: { strength: 8, magic: 15, endurance: 9, agility: 9, luck: 11 },
  affinities: { fire: "null", ice: "weak" },
  skills: [{ skill: "Agi", level: 15 }],
};

export const apsaras = {
  name: "Apsaras",
  arcana: "Priestess",
  level: 2,
  origin: "normal",
  stats: { strength: 2, magic: 4, endurance: 2, agility: 3, luck: 2 },
  affinities: { fire: "weak", ice: "resist" },
  skills: [{ skill: "Bufu", level: 2 }],
};

export const unicorn = {
  name: "Unicorn",
  arcana: "Priestess",
  level: 11,
  origin: "normal",
  stats: { strength: 5, magic: 10, endurance: 12, agility: 8, luck: 7 },
  affinities: { ice: "null", wind: "weak", light: "null", dark: "weak" },
  skills: [{ skill: "Kouha", level: 11 }],
};

export const highPixie = {
  name: "High Pixie",
  arcana: "Priestess",
  level: 20,
  origin: "normal",
  stats: { strength: 11, magic: 20, endurance: 10, agility: 13, luck: 13 },
  affinities: { ice: "null", wind: "weak" },
  skills: [{ skill: "Mabufu", level: 20 }],
};

export const silky = {
  name: "Silky",
  arcana: "Lovers",
  level: 5,
  origin: "normal",
  stats: { strength: 3, magic: 7, endurance: 3, agility: 4, luck: 5 },
  affinities: { fire: "weak", ice: "resist", elec: "weak" },
  skills: [{ skill: "Bufu", level: 5 }],
};

export const tamLin = {
  name: "Tam Lin",
  arcana: "Lovers",
  level: 13,
  origin: "normal",
  stats: { strength: 12, magic: 11, endurance: 8, agility: 10, luck: 5 },
  affinities: { slash: "resist", elec: "null", dark: "weak" },
  skills: [{ skill: "Zio", level: 13 }],
};

export const angel = {
  name: "Angel",
  arcana: "Justice",
  level: 4,
  origin: "normal",
  stats: { strength: 4, magic: 5, endurance: 3, agility: 4, luck: 3 },
  affinities: { elec: "resist", light: "resist", dark: "weak" },
  skills: [{ skill: "Garu", level: 4 }],
};

export const fortuna = {
  name: "Fortuna",
  arcana: "Fortune",
  level: 15,
  origin: "special",
  recipe: ["Angel", "Silky", "Unicorn"],
  stats: { strength: 7, magic: 17, endurance: 10, agility: 13, luck: 11 },
  affinities: { fire: "null", elec: "weak", wind: "null" },
  skills: [{ skill: "Garu", level: 15 }],
};

export const sandman = {
  name: "Sandman",
  arcana: "Fortune",
  level: 20,
  origin: "normal",
  stats: { strength: 13, magic: 13, endurance: 15, agility: 15, luck: 20 },
  affinities: { fire: "null", ice: "weak", elec: "weak", wind: "null" },
  skills: [{ skill: "Garula", level: 20 }],
};

export const nigiMitama = {
  name: "Nigi Mitama",
  arcana: "Temperance",
  level: 12,
  origin: "normal",
  stats: { strength: 6, magic: 10, endurance: 9, agility: 10, luck: 8 },
  affinities: { elec: "weak", wind: "null", light: "resist", dark: "resist" },
  skills: [{ skill: "Media", level: 12 }],
};
