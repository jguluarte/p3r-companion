const getWidth = (breakpoint) => {
    const { documentElement } = document;

    return getComputedStyle(documentElement).getPropertyValue(breakpoint);
};

export const widerThan = (breakpoint) => `(width >= ${getWidth(breakpoint)})`;
