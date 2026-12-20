import { AFFINITY, ELEMENT, FUSION, STAT } from "@constants";

export const pixie = {
    name: "Pixie",
    arcana: "lovers",
    level: 2,
    stats: {
        [STAT.strength]: 2,
        [STAT.magic]: 2,
        [STAT.endurance]: 2,
        [STAT.agility]: 4,
        [STAT.luck]: 3,
    },
    defenses: {
        [ELEMENT.ice]: AFFINITY.weak.name,
        [ELEMENT.elec]: AFFINITY.resist.name,
    },
};

export const nekomata = {
    name: "Nekomata",
    arcana: "magician",
    level: 3,
    stats: {
        [STAT.strength]: 4,
        [STAT.magic]: 4,
        [STAT.endurance]: 2,
        [STAT.agility]: 5,
        [STAT.luck]: 2,
    },
    defenses: {
        [ELEMENT.elec]: AFFINITY.weak.name,
        [ELEMENT.wind]: AFFINITY.resist.name,
    },
};

export const jackFrost = {
    name: "Jack Frost",
    arcana: "magician",
    level: 8,
    stats: {
        [STAT.strength]: 5,
        [STAT.magic]: 9,
        [STAT.endurance]: 8,
        [STAT.agility]: 6,
        [STAT.luck]: 4,
    },
    defenses: {
        [ELEMENT.fire]: AFFINITY.weak.name,
        [ELEMENT.ice]: AFFINITY.null.name,
    },
};

export const blackFrost = {
    name: "Black Frost",
    arcana: "fool",
    level: 37,
    fusion: FUSION.special,
    stats: {
        [STAT.strength]: 22,
        [STAT.magic]: 34,
        [STAT.endurance]: 23,
        [STAT.agility]: 25,
        [STAT.luck]: 20,
    },
    defenses: {
        [ELEMENT.fire]: AFFINITY.null.name,
        [ELEMENT.ice]: AFFINITY.drain.name,
        [ELEMENT.light]: AFFINITY.weak.name,
        [ELEMENT.dark]: AFFINITY.repel.name,
    },
};

export const arsene = {
    name: "Arsene",
    arcana: "fool",
    level: 23,
    dlc: "p5r-1",
    stats: {
        [STAT.strength]: 17,
        [STAT.magic]: 17,
        [STAT.endurance]: 14,
        [STAT.agility]: 18,
        [STAT.luck]: 11,
    },
    defenses: {
        [ELEMENT.light]: AFFINITY.weak.name,
        [ELEMENT.dark]: AFFINITY.resist.name,
    },
};
