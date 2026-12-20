export const TIME_OF_DAY = Object.freeze({
    EARLY_MORNING: "Early morning",
    MORNING: "Morning",
    LUNCH: "Lunch",
    AFTERNOON: "Afternoon",
    DAYTIME: "Daytime",
    AFTER_SCHOOL: "After school",
    EVENING: "Evening",
    DARK_HOUR: "Dark Hour",
});

function __pair(name, acronym = name[0].toUpperCase() + name[1]) {
    return { name, acronym };
}

// prettier-ignore
export const STAT = Object.freeze({
    STRENGTH:  __pair("strength"),
    MAGIC:     __pair("magic"),
    ENDURANCE: __pair("endurance"),
    AGILITY:   __pair("agility"),
    LUCK:      __pair("luck"),
});

// prettier-ignore
export const ELEMENT = Object.freeze({
    SLASH:    __pair("slash"),
    STRIKE:   __pair("strike", "Stk"),
    PIERCE:   __pair("pierce"),
    FIRE:     __pair("fire"),
    ICE:      __pair("ice"),
    ELEC:     __pair("elec"),
    WIND:     __pair("wind"),
    LIGHT:    __pair("light"),
    DARK:     __pair("dark"),
    ALMIGHTY: __pair("almighty"),
});

// prettier-ignore
export const AFFINITY = Object.freeze({
    NORMAL: __pair("normal", "·"),
    WEAK:   __pair("weak", "Wk"),
    RESIST: __pair("resist", "Rs"),
    NULL:   __pair("null"),
    REPEL:  __pair("repel", "Rp"),
    DRAIN:  __pair("drain"),
});

// prettier-ignore
export const FUSION = Object.freeze({
    NORMAL:  "normal",
    SPECIAL: "special",
});

// prettier-ignore
export const SOCIAL_STAT = Object.freeze({
    CHARM:     "Charm",
    COURAGE:   "Courage",
    ACADEMICS: "Academics",
});

// prettier-ignore
export const SCHEDULE_TYPE = Object.freeze({
    STAT:    "stat",
    MONEY:   "money",
    SOCIAL:  "social",
    WARNING: "warning",
});

// prettier-ignore
export const LOCATION = Object.freeze({
    DORM:     "Dorm",
    SCHOOL:   "School",
    TARTARUS: "Tartarus",
});

export const LOCALE = "en-US";
export const MONTH_DAY = Object.freeze({ month: "numeric", day: "numeric" });
