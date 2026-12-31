export const LOCALE = "en-US";
export const MONTH_DAY = Object.freeze({ month: "numeric", day: "numeric" });
export const DATE_TIME = Object.freeze({
    dateStyle: "medium",
    timeStyle: "short",
});

// Utilities
const strList = (s) => s.trim().split(/\s+/);

const asSelf = (x) => [x, x];
const frozenMap = (map) => Object.freeze(Object.fromEntries(map));
const constantFromList = (names) => frozenMap(names.map(asSelf));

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

export const STAT = constantFromList(
    strList("strength magic endurance agility luck"),
);

export const RESISTIBLE_ELEMENT = constantFromList(
    strList("slash strike pierce fire ice elec wind light dark"),
);

export const ELEMENT = constantFromList([
    ...Object.values(RESISTIBLE_ELEMENT),
    "almighty",
]);

export const AFFINITY = constantFromList(
    strList("normal weak resist null repel drain"),
);

export const SKILL_TYPE = constantFromList([
    ...Object.values(ELEMENT),
    ...strList("ailment recovery support passive"),
]);

export const RESOURCE = constantFromList(strList("sp hp theurgy"));

export const SKILL_COLUMN = constantFromList(strList("name type cost"));
export const PERSONA_COLUMN = constantFromList(strList("level name arcana"));

// a sort's direction, in aria-sort's words
export const SORT = constantFromList(strList("ascending descending"));

// the word that joins a search's rules, in SVAR's words
export const GLUE = constantFromList(strList("and or"));

export const FUSION = constantFromList(strList("normal special"));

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

export const MIN_LEVEL = 1;
export const MAX_LEVEL = 99;

export const FLAG = constantFromList(
    strList("hangout optional missable money warning deadline"),
);
