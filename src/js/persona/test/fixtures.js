import { AFFINITY, ELEMENT, FUSION } from "@constants";

export const pixie = {
  name: "Pixie",
  arcana: "Lovers",
  level: 2,
  affinities: {
    [ELEMENT.ICE.name]: AFFINITY.WEAK.name,
    [ELEMENT.ELEC.name]: AFFINITY.RESIST.name,
  },
};

export const nekomata = {
  name: "Nekomata",
  arcana: "Magician",
  level: 3,
  affinities: {
    [ELEMENT.ELEC.name]: AFFINITY.WEAK.name,
    [ELEMENT.WIND.name]: AFFINITY.RESIST.name,
  },
};

export const jackFrost = {
  name: "Jack Frost",
  arcana: "Magician",
  level: 8,
  affinities: {
    [ELEMENT.FIRE.name]: AFFINITY.WEAK.name,
    [ELEMENT.ICE.name]: AFFINITY.NULL.name,
  },
};

export const blackFrost = {
  name: "Black Frost",
  arcana: "Fool",
  level: 37,
  fusion: FUSION.SPECIAL,
  affinities: {
    [ELEMENT.FIRE.name]: AFFINITY.NULL.name,
    [ELEMENT.ICE.name]: AFFINITY.DRAIN.name,
    [ELEMENT.LIGHT.name]: AFFINITY.WEAK.name,
    [ELEMENT.DARK.name]: AFFINITY.REPEL.name,
  },
};

export const arsene = {
  name: "Arsene",
  arcana: "Fool",
  level: 23,
  dlc: "p5r-1",
  affinities: {
    [ELEMENT.LIGHT.name]: AFFINITY.WEAK.name,
    [ELEMENT.DARK.name]: AFFINITY.RESIST.name,
  },
};
