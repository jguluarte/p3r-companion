import { AFFINITY, ELEMENT, INHERITANCE, STAT } from "@constants";

export const pixie = {
    name: "Pixie",
    arcana: "lovers",
    level: 2,
    inheritance: INHERITANCE.recovery,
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
    inheritance: INHERITANCE["wind a"],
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
    inheritance: INHERITANCE["ice a"],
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

export const omoikane = {
    name: "Omoikane",
    arcana: "hierophant",
    level: 7,
    inheritance: INHERITANCE["elec l"],
    stats: {
        [STAT.strength]: 4,
        [STAT.magic]: 8,
        [STAT.endurance]: 6,
        [STAT.agility]: 4,
        [STAT.luck]: 6,
    },
    defenses: {
        [ELEMENT.elec]: AFFINITY.resist,
        [ELEMENT.dark]: AFFINITY.weak,
    },
    moveset: { innate: "Zio" },
};

export const forneus = {
    name: "Forneus",
    arcana: "emperor",
    level: 7,
    inheritance: INHERITANCE["wind a"],
    stats: {
        [STAT.strength]: 5,
        [STAT.magic]: 6,
        [STAT.endurance]: 7,
        [STAT.agility]: 6,
        [STAT.luck]: 4,
    },
    defenses: {
        [ELEMENT.ice]: AFFINITY.resist,
        [ELEMENT.elec]: AFFINITY.weak,
    },
    moveset: { innate: "Bufu" },
};

export const silky = {
    name: "Silky",
    arcana: "lovers",
    level: 5,
    inheritance: INHERITANCE["ice a"],
    stats: {
        [STAT.strength]: 3,
        [STAT.magic]: 7,
        [STAT.endurance]: 3,
        [STAT.agility]: 4,
        [STAT.luck]: 5,
    },
    defenses: {
        [ELEMENT.fire]: AFFINITY.weak,
        [ELEMENT.ice]: AFFINITY.resist,
        [ELEMENT.elec]: AFFINITY.weak,
    },
    moveset: { innate: "Bewilder" },
};

export const tamLin = {
    name: "Tam Lin",
    arcana: "lovers",
    level: 13,
    inheritance: INHERITANCE["light a"],
    stats: {
        [STAT.strength]: 12,
        [STAT.magic]: 11,
        [STAT.endurance]: 8,
        [STAT.agility]: 10,
        [STAT.luck]: 5,
    },
    defenses: {
        [ELEMENT.slash]: AFFINITY.resist,
        [ELEMENT.elec]: AFFINITY.null,
        [ELEMENT.light]: AFFINITY.resist,
        [ELEMENT.dark]: AFFINITY.weak,
    },
    moveset: { innate: "Power Slash" },
};

export const blackFrost = {
    name: "Black Frost",
    arcana: "fool",
    level: 37,
    recipe: ["Jack Frost", "Jack-o'-Lantern", "King Frost"],
    inheritance: INHERITANCE.almighty,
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

export const jackOLantern = {
    name: "Jack-o'-Lantern",
    arcana: "magician",
    level: 15,
    inheritance: INHERITANCE["fire a"],
    stats: {
        [STAT.strength]: 8,
        [STAT.magic]: 15,
        [STAT.endurance]: 9,
        [STAT.agility]: 9,
        [STAT.luck]: 11,
    },
    defenses: {
        [ELEMENT.fire]: AFFINITY.null,
        [ELEMENT.ice]: AFFINITY.weak,
    },
    moveset: { innate: "Agi" },
};

export const kingFrost = {
    name: "King Frost",
    arcana: "emperor",
    level: 34,
    inheritance: INHERITANCE["ice a"],
    stats: {
        [STAT.strength]: 18,
        [STAT.magic]: 31,
        [STAT.endurance]: 26,
        [STAT.agility]: 14,
        [STAT.luck]: 20,
    },
    defenses: {
        [ELEMENT.fire]: AFFINITY.weak,
        [ELEMENT.ice]: AFFINITY.drain,
    },
    moveset: { innate: "Bufula" },
};

export const arsene = {
    name: "Arsene",
    arcana: "fool",
    level: 23,
    prerequisite: [{ dlc: "p5r-1" }],
    inheritance: INHERITANCE["dark a"],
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
