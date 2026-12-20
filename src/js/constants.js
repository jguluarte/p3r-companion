// prettier-ignore
export const TIME_OF_DAY = Object.freeze({
    early_morning: "early_morning",
    morning:       "morning",
    lunch:         "lunch",
    afternoon:     "afternoon",
    daytime:       "daytime",
    after_school:  "after_school",
    evening:       "evening",
    dark_hour:     "dark_hour",
});

function __pair(name, acronym = name[0].toUpperCase() + name[1]) {
    return { name, acronym, toString: () => name };
}

// prettier-ignore
export const STAT = Object.freeze({
    strength:  __pair("strength"),
    magic:     __pair("magic"),
    endurance: __pair("endurance"),
    agility:   __pair("agility"),
    luck:      __pair("luck"),
});

// prettier-ignore
export const ELEMENT = Object.freeze({
    slash:    __pair("slash"),
    strike:   __pair("strike", "Stk"),
    pierce:   __pair("pierce"),
    fire:     __pair("fire"),
    ice:      __pair("ice"),
    elec:     __pair("elec"),
    wind:     __pair("wind"),
    light:    __pair("light"),
    dark:     __pair("dark"),
    almighty: __pair("almighty"),
});

// prettier-ignore
export const AFFINITY = Object.freeze({
    normal: __pair("normal", "·"),
    weak:   __pair("weak", "Wk"),
    resist: __pair("resist", "Rs"),
    null:   __pair("null"),
    repel:  __pair("repel", "Rp"),
    drain:  __pair("drain"),
});

// prettier-ignore
export const FUSION = Object.freeze({
    normal:  "normal",
    special: "special",
});

// prettier-ignore
export const SOCIAL_STAT = Object.freeze({
    charm:     "charm",
    courage:   "courage",
    academics: "academics",
});

// prettier-ignore
export const SCHEDULE_TYPE = Object.freeze({
    stat:    "stat",
    money:   "money",
    social:  "social",
    warning: "warning",
});

// prettier-ignore
export const LOCATION = Object.freeze({
    dorm:     "dorm",
    school:   "school",
    tartarus: "tartarus",
});

export const LOCALE = "en-US";
export const MONTH_DAY = Object.freeze({ month: "numeric", day: "numeric" });
