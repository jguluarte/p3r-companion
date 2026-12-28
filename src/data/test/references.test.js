import jsyaml from "js-yaml";
import { describe, expect, test } from "vitest";

import arcanaYaml from "@data/arcana.yaml?raw";
import skillsYaml from "@data/skills.yaml?raw";
import dlcYaml from "@data/dlc.yaml?raw";
import personasYaml from "@data/personas.yaml?raw";
import scheduleYaml from "@data/schedule.yaml?raw";
import citationsYaml from "@data/citations.yaml?raw";

import { ARCANA, MAX_RANK } from "@constants";
import { Persona } from "@js/persona/persona.js";
import { Timeline } from "@js/schedule/timeline.js";

const dlc = jsyaml.load(dlcYaml);
const arcana = jsyaml.load(arcanaYaml);
const skills = jsyaml.load(skillsYaml);
const personas = jsyaml.load(personasYaml);
const schedule = jsyaml.load(scheduleYaml);
const citations = jsyaml.load(citationsYaml);

const missing = (named, known) => [
    ...new Set(named).difference(new Set(known)),
];

const isTheurgy = (name) => skills[name].cost === "Theurgy gauge";

const skillsOf = ({ moveset }) => Object.values(moveset).flat();

const prerequisitesOf = ({ prerequisite }) => prerequisite ?? {};

const prerequisites = personas.map(prerequisitesOf);

const siteName = (url) => new URL(url).hostname.replace(/^www\./, "");

describe("arcana.yaml", () => {
    test("holds each Arcana the game has, once", () => {
        const names = arcana.map(({ name }) => name).toSorted();
        const expected = Object.values(ARCANA).toSorted();

        expect(names, "differs from ARCANA in constants.js").toEqual(expected);
    });
});

describe("skills.yaml", () => {
    test("holds only Theurgies and skills a Persona learns", () => {
        const learned = personas.flatMap(skillsOf);

        const names = Object.keys(skills);
        const learnable = names.filter((name) => !isTheurgy(name));

        const unlearned = missing(learnable, learned);

        expect(unlearned, "skills no moveset has").toEqual([]);
    });
});

describe("personas.yaml", () => {
    test("names only Arcana the game has", () => {
        expect(() => personas.map(Persona.fromYAML)).not.toThrow();
    });

    test("names only skills skills.yaml has", () => {
        const named = personas.flatMap(skillsOf);
        const known = Object.keys(skills);

        const unknown = missing(named, known);

        expect(unknown, "skills skills.yaml doesn't have").toEqual([]);
    });

    test("gives each Persona its own name", () => {
        const names = personas.map(({ name }) => name);
        const repeated = names.filter((name, i) => names.indexOf(name) !== i);

        expect(repeated, "names more than one Persona has").toEqual([]);
    });

    test("names only DLC dlc.yaml has", () => {
        const named = prerequisites.flatMap((entry) => entry.dlc ?? []);
        const known = dlc.map(({ id }) => id);

        const unknown = missing(named, known);

        expect(unknown, "DLC dlc.yaml doesn't have").toEqual([]);
    });

    test("names only bond ranks the Schedule has", () => {
        const { activities } = Timeline.fromYAML(schedule);

        const ranksOf = ({ bonds }) => Object.entries(bonds ?? {});
        const neededRanks = prerequisites.flatMap(ranksOf);

        const isUnscheduled = ([arcana, rank]) => {
            const isOfArcana = (line) => line.arcana === arcana;
            const lines = activities.filter(isOfArcana);

            return !lines.some((line) => line.rank === rank);
        };

        const unscheduled = neededRanks.filter(isUnscheduled);

        expect(unscheduled, "bond ranks the Schedule doesn't have").toEqual([]);
    });

    test("names only activities the Schedule has", () => {
        const { activities } = Timeline.fromYAML(schedule);

        const named = prerequisites.flatMap((entry) => entry.activity ?? []);
        const known = activities.map(({ id }) => id);

        const unknown = missing(named, known);

        expect(unknown, "activities the Schedule doesn't have").toEqual([]);
    });

    test("has each Social Bond as one Persona's only bond, at rank 10", () => {
        const ranksOf = ({ bonds }) => Object.entries(bonds ?? {});
        const needsOneBond = (entry) => ranksOf(entry).length === 1;
        const isMax = ([, rank]) => rank === MAX_RANK.SOCIAL;

        const onlyBonds = prerequisites.filter(needsOneBond).flatMap(ranksOf);
        const rewarding = onlyBonds.filter(isMax).map(([name]) => name);

        const names = arcana.map(({ name }) => name).toSorted();

        expect(rewarding.toSorted(), "bonds rewarding Personas").toEqual(names);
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

describe("citations.yaml", () => {
    test("lists every site a Persona or a DLC cites", () => {
        const cited = [
            ...personas.flatMap(({ sources }) => sources ?? []),
            ...dlc.map(({ source }) => source),
        ];
        const listed = citations.flatMap(({ sources }) => sources);

        const unlisted = missing(cited.map(siteName), listed.map(siteName));

        expect(unlisted, "sites citations.yaml doesn't have").toEqual([]);
    });
});
