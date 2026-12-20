import { AFFINITY, ELEMENT, FUSION, STAT } from "@constants";

export const pixie = {
    name: "Pixie",
    arcana: "lovers",
    level: 2,
    stats: {
        [STAT.strength.name]: 2,
        [STAT.magic.name]: 2,
        [STAT.endurance.name]: 2,
        [STAT.agility.name]: 4,
        [STAT.luck.name]: 3,
    },
    affinities: {
        [ELEMENT.ice.name]: AFFINITY.weak.name,
        [ELEMENT.elec.name]: AFFINITY.resist.name,
    },
};

export const nekomata = {
    name: "Nekomata",
    arcana: "magician",
    level: 3,
    stats: {
        [STAT.strength.name]: 4,
        [STAT.magic.name]: 4,
        [STAT.endurance.name]: 2,
        [STAT.agility.name]: 5,
        [STAT.luck.name]: 2,
    },
    affinities: {
        [ELEMENT.elec.name]: AFFINITY.weak.name,
        [ELEMENT.wind.name]: AFFINITY.resist.name,
    },
};

export const jackFrost = {
    name: "Jack Frost",
    arcana: "magician",
    level: 8,
    stats: {
        [STAT.strength.name]: 5,
        [STAT.magic.name]: 9,
        [STAT.endurance.name]: 8,
        [STAT.agility.name]: 6,
        [STAT.luck.name]: 4,
    },
    affinities: {
        [ELEMENT.fire.name]: AFFINITY.weak.name,
        [ELEMENT.ice.name]: AFFINITY.null.name,
    },
};

export const blackFrost = {
    name: "Black Frost",
    arcana: "fool",
    level: 37,
    fusion: FUSION.special,
    stats: {
        [STAT.strength.name]: 22,
        [STAT.magic.name]: 34,
        [STAT.endurance.name]: 23,
        [STAT.agility.name]: 25,
        [STAT.luck.name]: 20,
    },
    affinities: {
        [ELEMENT.fire.name]: AFFINITY.null.name,
        [ELEMENT.ice.name]: AFFINITY.drain.name,
        [ELEMENT.light.name]: AFFINITY.weak.name,
        [ELEMENT.dark.name]: AFFINITY.repel.name,
    },
};

export const arsene = {
    name: "Arsene",
    arcana: "fool",
    level: 23,
    dlc: "p5r-1",
    stats: {
        [STAT.strength.name]: 17,
        [STAT.magic.name]: 17,
        [STAT.endurance.name]: 14,
        [STAT.agility.name]: 18,
        [STAT.luck.name]: 11,
    },
    affinities: {
        [ELEMENT.light.name]: AFFINITY.weak.name,
        [ELEMENT.dark.name]: AFFINITY.resist.name,
    },
};
