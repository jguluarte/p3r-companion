import jsyaml from "js-yaml";
import { describe, expect, test } from "vitest";

import arcanaYaml from "@data/arcana.yaml?raw";
import skillsYaml from "@data/skills.yaml?raw";
import dlcYaml from "@data/dlc_packs.yaml?raw";
import personasYaml from "@data/personas.yaml?raw";
import scheduleYaml from "@data/schedule.yaml?raw";

import { ARCANA, INHERITANCE } from "@constants";
import { Persona } from "@js/persona/persona.js";
import { Timeline } from "@js/schedule/timeline.js";

const dlc = jsyaml.load(dlcYaml);
const arcana = jsyaml.load(arcanaYaml);
const skills = jsyaml.load(skillsYaml);
const personas = jsyaml.load(personasYaml);
const schedule = jsyaml.load(scheduleYaml);

const missing = (named, known) => [
    ...new Set(named).difference(new Set(known)),
];

const isTheurgy = (name) => skills[name].cost === "Theurgy gauge";

const prerequisitesOf = ({ prerequisite }) => prerequisite ?? [];

describe("arcana.yaml", () => {
    test("holds each Arcana the game has, once", () => {
        const names = arcana.map(({ name }) => name).toSorted();
        const expected = Object.values(ARCANA).toSorted();

        expect(names, "differs from ARCANA in constants.js").toEqual(expected);
    });
});

describe("skills.yaml", () => {
    test("holds only Theurgies and skills a Persona learns", () => {
        const learned = personas.flatMap(({ moveset }) =>
            Object.values(moveset).flat(),
        );

        const names = Object.keys(skills);
        const learnable = names.filter((name) => !isTheurgy(name));

        const unlearned = missing(learnable, learned);

        expect(unlearned, "skills no moveset has").toEqual([]);
    });
});

describe("personas.yaml", () => {
    test("names only skills and Arcana their files have", () => {
        expect(() => personas.map(Persona.fromYAML)).not.toThrow();
    });

    test("gives each Persona its own name", () => {
        const names = personas.map(({ name }) => name);
        const repeated = names.filter((name, i) => names.indexOf(name) !== i);

        expect(repeated, "names more than one Persona has").toEqual([]);
    });

    test("names each inheritance type the game has", () => {
        const named = new Set(personas.map(({ inheritance }) => inheritance));
        const types = [...named].toSorted();
        const expected = Object.values(INHERITANCE).toSorted();

        expect(types, "differs from INHERITANCE in constants.js").toEqual(
            expected,
        );
    });

    test("names only DLC packs dlc_packs.yaml has", () => {
        const prerequisites = personas.flatMap(prerequisitesOf);
        const named = prerequisites.map((prerequisite) => prerequisite.dlc);
        const known = dlc.map(({ id }) => id);

        const unknown = missing(named, known);

        expect(unknown, "packs dlc_packs.yaml doesn't have").toEqual([]);
    });
});

describe("schedule.yaml", () => {
    test("names only Personas personas.yaml has", () => {
        const { days } = Timeline.fromYAML(schedule);
        const activities = days.flatMap((day) => day.activities);

        const named = activities.flatMap((activity) => activity.personas ?? []);
        const known = personas.map(({ name }) => name);

        const unknown = missing(named, known);

        expect(unknown, "Personas personas.yaml doesn't have").toEqual([]);
    });
});
