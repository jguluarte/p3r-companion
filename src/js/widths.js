const widthOf = (breakpoint) => {
    const { documentElement } = document;

    return getComputedStyle(documentElement).getPropertyValue(breakpoint);
};

export const narrowerThan = (breakpoint) => `(width < ${widthOf(breakpoint)})`;
export const widerThan = (breakpoint) => `(width >= ${widthOf(breakpoint)})`;
