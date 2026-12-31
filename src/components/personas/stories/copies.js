import * as fixture from "@js/persona/test/fixtures.js";

const { jackFrost, omoikane, silky } = fixture;

export const registered = {
    [omoikane.name]: {},
    [jackFrost.name]: {
        level: 11,
        stats: { strength: 6, magic: 12, endurance: 9, agility: 7 },
        moves: ["Bufu", "Pulinpa", "Mabufu", "Sonic Punch", "Dia"],
    },
};

export const carried = {
    [silky.name]: {},
    [jackFrost.name]: {
        level: 12,
        stats: { strength: 6, magic: 13, endurance: 9, agility: 7 },
        moves: [
            "Bufu",
            "Pulinpa",
            "Mabufu",
            "Sonic Punch",
            "Dia",
            "Freeze Boost",
        ],
    },
};
