import { AFFINITY, ELEMENT, FUSION, STAT } from "@constants";

export const pixie = {
    name: "Pixie",
    arcana: "Lovers",
    level: 2,
    stats: {
        [STAT.STRENGTH.name]: 2,
        [STAT.MAGIC.name]: 2,
        [STAT.ENDURANCE.name]: 2,
        [STAT.AGILITY.name]: 4,
        [STAT.LUCK.name]: 3,
    },
    affinities: {
        [ELEMENT.ICE.name]: AFFINITY.WEAK.name,
        [ELEMENT.ELEC.name]: AFFINITY.RESIST.name,
    },
};

export const nekomata = {
    name: "Nekomata",
    arcana: "Magician",
    level: 3,
    stats: {
        [STAT.STRENGTH.name]: 4,
        [STAT.MAGIC.name]: 4,
        [STAT.ENDURANCE.name]: 2,
        [STAT.AGILITY.name]: 5,
        [STAT.LUCK.name]: 2,
    },
    affinities: {
        [ELEMENT.ELEC.name]: AFFINITY.WEAK.name,
        [ELEMENT.WIND.name]: AFFINITY.RESIST.name,
    },
};

export const jackFrost = {
    name: "Jack Frost",
    arcana: "Magician",
    level: 8,
    stats: {
        [STAT.STRENGTH.name]: 5,
        [STAT.MAGIC.name]: 9,
        [STAT.ENDURANCE.name]: 8,
        [STAT.AGILITY.name]: 6,
        [STAT.LUCK.name]: 4,
    },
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
    stats: {
        [STAT.STRENGTH.name]: 22,
        [STAT.MAGIC.name]: 34,
        [STAT.ENDURANCE.name]: 23,
        [STAT.AGILITY.name]: 25,
        [STAT.LUCK.name]: 20,
    },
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
    stats: {
        [STAT.STRENGTH.name]: 17,
        [STAT.MAGIC.name]: 17,
        [STAT.ENDURANCE.name]: 14,
        [STAT.AGILITY.name]: 18,
        [STAT.LUCK.name]: 11,
    },
    affinities: {
        [ELEMENT.LIGHT.name]: AFFINITY.WEAK.name,
        [ELEMENT.DARK.name]: AFFINITY.RESIST.name,
    },
};
