export const LOCALE = "en-US";
export const MONTH_DAY = Object.freeze({ month: "numeric", day: "numeric" });

// Utilities
const strList = (s) => s.trim().split(/\s+/);

const asSelf = (x) => [x, x];
const frozenMap = (map) => Object.freeze(Object.fromEntries(map));
const constantFromList = (names) => frozenMap(names.map(asSelf));

function constantWithAcronyms(names, overrides = {}) {
    const constant = constantFromList(names);

    return [constant, withAcronyms(constant, overrides)];
}

function withAcronyms(constant, overrides = {}) {
    const acronymOf = (name) => [name, overrides[name] ?? name.slice(0, 2)];
    return frozenMap(Object.keys(constant).map(acronymOf));
}

// Time of day
// prettier-ignore
export const TIME_OF_DAY = constantFromList(strList(`
    early_morning
    morning lunch
    afternoon daytime
    after_school
    evening
    dark_hour
`));

export const [STAT, STAT_ACRONYM] = constantWithAcronyms(
    strList("strength magic endurance agility luck"),
);

export const [ELEMENT, ELEMENT_ACRONYM] = constantWithAcronyms(
    strList("slash strike pierce fire ice elec wind light dark almighty"),
    { strike: "stk" },
);

export const [AFFINITY, AFFINITY_ACRONYM] = constantWithAcronyms(
    strList("normal weak resist null repel drain"),
    { normal: "·", weak: "wk", resist: "rs", repel: "rp" },
);

export const SKILL_TYPE = constantFromList([
    ...Object.values(ELEMENT),
    ...strList("ailment recovery support passive"),
]);

export const FUSION = constantFromList(strList("normal special"));

// prettier-ignore
export const INHERITANCE = constantFromList([
    "almighty", "ailment", "recovery", "magic a",
    "slash a", "strike a", "pierce a",
    "fire a", "ice a", "elec a", "wind a", "light a", "dark a",
    "fire d", "ice d", "elec d", "wind d",
    "fire l", "ice l", "elec l", "wind l",
    "slash b", "strike b", "pierce b",
    "fire b", "ice b", "elec b", "wind b", "light b",
]);

// prettier-ignore
const _arcana = ["hanged man", ...strList(`
    aeon chariot death devil emperor empress fool fortune hermit hierophant
    judgement justice lovers magician moon priestess star strength sun
    temperance tower
`)];
export const ARCANA = constantFromList(_arcana);

// prettier-ignore
export const SOCIAL_STAT = constantFromList(strList(`
    charm courage academics
`));

export const JOB = constantFromList(["cafe", "be blue v", "screen shot"]);

// prettier-ignore
export const LINKED_EPISODE = constantFromList(strList(`
    akihiko junpei ken koromaru ryoji shinjiro
`));

export const LOCATION = constantFromList([
    "dorm",
    "school",
    "tartarus",
    "beach",
    "station",
    "strip mall",
    "paulownia mall",
    "naganaki shrine",
]);

export const ACTIVITY_TYPES = Object.freeze({
    STAT: "stat",
    SOCIAL: "social",
    PERSONA: "persona",
    FUSION: "fusion",
    BRANCHED: "branched",
    JOB: "job",
    REQUEST: "request",
    LINKED_EPISODE: "linked episode",
});

export const MAX_RANK = Object.freeze({ STAT: 6, SOCIAL: 10 });

export const FLAG = constantFromList(
    strList("hangout optional missable money warning deadline"),
);
