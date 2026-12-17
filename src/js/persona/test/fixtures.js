import { AFFINITY, ELEMENT, ORIGIN } from "@constants";

export const pixie = {
  name: "Pixie",
  arcana: "Lovers",
  level: 2,
  origin: ORIGIN.NORMAL,
  affinities: {
    [ELEMENT.ICE]: AFFINITY.WEAK,
    [ELEMENT.ELEC]: AFFINITY.RESIST,
  },
};

export const nekomata = {
  name: "Nekomata",
  arcana: "Magician",
  level: 3,
  origin: ORIGIN.NORMAL,
  affinities: {
    [ELEMENT.ELEC]: AFFINITY.WEAK,
    [ELEMENT.WIND]: AFFINITY.RESIST,
  },
};

export const jackFrost = {
  name: "Jack Frost",
  arcana: "Magician",
  level: 8,
  origin: ORIGIN.NORMAL,
  affinities: {
    [ELEMENT.FIRE]: AFFINITY.WEAK,
    [ELEMENT.ICE]: AFFINITY.NULL,
  },
};

export const blackFrost = {
  name: "Black Frost",
  arcana: "Fool",
  level: 37,
  origin: ORIGIN.SPECIAL,
  affinities: {
    [ELEMENT.FIRE]: AFFINITY.NULL,
    [ELEMENT.ICE]: AFFINITY.DRAIN,
    [ELEMENT.LIGHT]: AFFINITY.WEAK,
    [ELEMENT.DARK]: AFFINITY.REPEL,
  },
};

export const arsene = {
  name: "Arsene",
  arcana: "Fool",
  level: 23,
  dlc: "p5r-1",
  affinities: {
    [ELEMENT.LIGHT]: AFFINITY.WEAK,
    [ELEMENT.DARK]: AFFINITY.RESIST,
  },
};
