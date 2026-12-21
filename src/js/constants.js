// Utilities
function asConstant(names) {
    return Object.freeze(Object.fromEntries(names.map((name) => [name, name])));
}

function constantFromList(...names)

function withAcronyms(constant, overrides = {}) {
    const acronymOf = (name) => overrides[name] ?? name.slice(0, 2);
    const acronyms = Object.keys(constant)
        .map((name) => [name, acronymOf(name)]);

    return Object.freeze(Object.fromEntries(acronyms));
}

const strList = (s) => s.trim().split(/\s+/);

export const LOCALE = "en-US";
export const MONTH_DAY = Object.freeze({ month: "numeric", day: "numeric" });

// Time of day
export const TIME_OF_DAY = asConstant(...strList(`
    early_morning
    morning lunch
    afternoon daytime
    after_school
    evening
    dark_hour
`));


export const STAT, STAT_ACRONYM = constantWithAcronyms(
    strList("strength magic endurance agility luck")
);


export const ELEMENT = constantFromList(strList(`
    slash strike pierce fire ice elec wind light dark almighty
`));
export const ELEMENT_ACRONYM = withAcronyms(ELEMENT, { strike: "stk" });

export const AFFINITY = constantFromList(
    strList("normal weak resist null repel drain")
);
export const AFFINITY_ACRONYM = withAcronyms(AFFINITY, {
    normal: "·", weak: "wk", resist: "rs", repel: "rp" });

export const FUSION = constantFromList(strList("normal special"));


const _arcana = ["hanged man", ...strList(`
    aeon chariot death devil emperor empress fool fortune hermit hierophant
    judgement justice lovers magician moon priestess star strength sun
    temperance tower
`)];
export const ARCANA = constantFromList(_arcana);


export const SOCIAL_STAT = constantFromList(strList(`
    charm courage academics
`));

export const SCHEDULE_TYPE = constantFromList(strList(`
    stat money social warning
`));

export const LOCATION = constantFromList(
    strList("dorm school tartarus")
);
