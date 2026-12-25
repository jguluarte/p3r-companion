import { z } from "zod";

import { ARCANA } from "@constants";

const EVERY_ARCANA = Object.values(ARCANA);

const PAIRS = EVERY_ARCANA.flatMap((first, i) =>
    EVERY_ARCANA.slice(i + 1).map((second) => [first, second]),
);

function refuseArcanaWithItself(chart, ctx) {
    for (const arcana of EVERY_ARCANA) {
        if (chart[arcana]?.[arcana] !== undefined) {
            ctx.addIssue(`${arcana} is written with itself`);
        }
    }
}

function requireEachPairOnce(chart, ctx) {
    for (const [first, second] of PAIRS) {
        const written = [chart[first]?.[second], chart[second]?.[first]];
        const times = written.filter((result) => result !== undefined).length;

        if (times !== 1) {
            ctx.addIssue(`${first} and ${second} are written ${times} times`);
        }
    }
}

function fullChart(halfChart) {
    const chart = {};

    for (const arcana of EVERY_ARCANA) {
        chart[arcana] = { [arcana]: arcana };
    }

    for (const [first, results] of Object.entries(halfChart)) {
        for (const [second, result] of Object.entries(results)) {
            chart[first][second] = result;
            chart[second][first] = result;
        }
    }

    return chart;
}

const Arcana = z.enum(ARCANA);
const Results = z.partialRecord(Arcana, Arcana.nullable());

// prettier-ignore
export const Chart = z.partialRecord(Arcana, Results)
    .superRefine(refuseArcanaWithItself)
    .superRefine(requireEachPairOnce)
    .transform(fullChart);
