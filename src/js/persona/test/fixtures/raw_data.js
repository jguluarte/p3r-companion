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
        [ELEMENT.ice]: AFFINITY.weak,
        [ELEMENT.elec]: AFFINITY.resist,
    },
    moveset: {
        innate: ["Dia", "Pulinpa"],
        4: "Zio",
        5: "Tarukaja",
        6: "Resist Confuse",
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
        [ELEMENT.elec]: AFFINITY.weak,
        [ELEMENT.wind]: AFFINITY.resist,
    },
    moveset: {
        innate: ["Agi", "Rakunda"],
        4: "Power Slash",
        5: "Resist Distress",
        6: "Marin Karin",
        8: "Maragi",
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
        [ELEMENT.fire]: AFFINITY.weak,
        [ELEMENT.ice]: AFFINITY.null,
    },
    moveset: {
        innate: ["Bufu", "Pulinpa"],
        10: "Mabufu",
        11: "Sonic Punch",
        12: "Freeze Boost",
        13: "Ice Boost",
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
        [ELEMENT.fire]: AFFINITY.null,
        [ELEMENT.ice]: AFFINITY.drain,
        [ELEMENT.light]: AFFINITY.weak,
        [ELEMENT.dark]: AFFINITY.repel,
    },
    moveset: { innate: "Bufula" },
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
        [ELEMENT.light]: AFFINITY.weak,
        [ELEMENT.dark]: AFFINITY.resist,
    },
    moveset: { innate: "Eiga" },
};
