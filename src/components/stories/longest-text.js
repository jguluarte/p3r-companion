export const findLongest = (items, { by: length }) =>
    items.reduce((longest, item) =>
        length(item) > length(longest) ? item : longest,
    );

export const textLength = (text) => text.length;
export const nameLength = ({ name }) => name.length;
export const wordLength = ({ name }) =>
    Math.max(...name.split(/\s|-/).map((word) => word.length));
