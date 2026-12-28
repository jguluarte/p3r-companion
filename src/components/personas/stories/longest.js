export const longest = (personas, lengthOf) =>
    personas.reduce((one, other) =>
        lengthOf(other) > lengthOf(one) ? other : one,
    );

export const nameLength = ({ name }) => name.length;
export const wordLength = ({ name }) =>
    Math.max(...name.split(/\s|-/).map((word) => word.length));
