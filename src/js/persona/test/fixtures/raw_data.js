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
    skills: [
        { skill: "Dia", level: 2 },
        { skill: "Pulinpa", level: 2 },
        { skill: "Zio", level: 4 },
        { skill: "Tarukaja", level: 5 },
        { skill: "Resist Confuse", level: 6 },
    ],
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
    skills: [
        { skill: "Agi", level: 3 },
        { skill: "Rakunda", level: 3 },
        { skill: "Power Slash", level: 4 },
        { skill: "Resist Distress", level: 5 },
        { skill: "Marin Karin", level: 6 },
        { skill: "Maragi", level: 8 },
    ],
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
    skills: [
        { skill: "Bufu", level: 8 },
        { skill: "Pulinpa", level: 8 },
        { skill: "Mabufu", level: 10 },
        { skill: "Sonic Punch", level: 11 },
        { skill: "Freeze Boost", level: 12 },
        { skill: "Ice Boost", level: 13 },
    ],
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
    skills: [
        { skill: "Maeiga", level: 37 },
        { skill: "Bufula", level: 37 },
        { skill: "Matarukaja", level: 37 },
        { skill: "Agidyne", level: 38 },
        { skill: "Dark Boost", level: 39 },
        { skill: "Bufudyne", level: 40 },
        { skill: "Fast Heal", level: 42 },
        { skill: "Resist Light", level: 43 },
    ],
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
    skills: [
        { skill: "Eiga", level: 23 },
        { skill: "Fatal End", level: 23 },
        { skill: "Dark Driver", level: 23 },
        { skill: "Evil Smile", level: 24 },
        { skill: "Vacuum Slash", level: 25 },
        { skill: "Maeiga", level: 27 },
        { skill: "Survival Trick", level: 29 },
    ],
};
