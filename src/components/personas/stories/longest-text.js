export const findLongest = (personas, { by: length }) =>
    personas.reduce((longest, persona) =>
        length(persona) > length(longest) ? persona : longest,
    );

export const nameLength = ({ name }) => name.length;
export const wordLength = ({ name }) =>
    Math.max(...name.split(/\s|-/).map((word) => word.length));
