import { ZodError } from "zod";
import { describe, expect, test } from "vitest";

import jsyaml from "js-yaml";
import chartYaml from "@data/arcana_chart.yaml?raw";

import { ARCANA } from "@constants";
import * as schema from "@js/fusion/schema.js";
import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";

const rawChart = () => jsyaml.load(chartYaml);

describe("the Arcana chart", () => {
    test("gives a pair's Arcana either way round", async () => {
        const chart = await loadArcanaChartFromYAML();

        expect(chart[ARCANA.fool][ARCANA.magician]).toBe(ARCANA.hierophant);
        expect(chart[ARCANA.magician][ARCANA.fool]).toBe(ARCANA.hierophant);
    });

    test("gives an Arcana fused with itself as itself", async () => {
        const chart = await loadArcanaChartFromYAML();

        expect(chart[ARCANA.fool][ARCANA.fool]).toBe(ARCANA.fool);
    });

    test("gives nothing for a pair that makes nothing", async () => {
        const chart = await loadArcanaChartFromYAML();

        expect(chart[ARCANA.death][ARCANA.aeon]).toBeNull();
        expect(chart[ARCANA.aeon][ARCANA.death]).toBeNull();
    });
});

describe("the Arcana chart's YAML", () => {
    test("is refused with an Arcana the game doesn't have", () => {
        const chart = { ...rawChart(), joker: {} };

        expect(() => schema.Chart.parse(chart)).toThrow(ZodError);
    });

    test("is refused with a result the game doesn't have", () => {
        const chart = rawChart();
        chart[ARCANA.fool][ARCANA.magician] = "joker";

        expect(() => schema.Chart.parse(chart)).toThrow(ZodError);
    });

    test("is refused with a pair missing", () => {
        const chart = rawChart();
        delete chart[ARCANA.fool][ARCANA.magician];

        expect(() => schema.Chart.parse(chart)).toThrow(ZodError);
    });

    test("is refused with an Arcana written with itself", () => {
        const chart = rawChart();
        chart[ARCANA.fool][ARCANA.fool] = ARCANA.fool;

        expect(() => schema.Chart.parse(chart)).toThrow(ZodError);
    });

    test("is refused with a pair written both ways round", () => {
        const chart = rawChart();
        chart[ARCANA.magician][ARCANA.fool] = ARCANA.hierophant;

        expect(() => schema.Chart.parse(chart)).toThrow(ZodError);
    });
});
