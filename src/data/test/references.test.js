import jsyaml from "js-yaml";
import { describe, expect, test } from "vitest";

import arcanaYaml from "../arcana.yaml?raw";
import skillsYaml from "../skills.yaml?raw";
import dlcYaml from "../dlc.yaml?raw";
import personasYaml from "../personas.yaml?raw";
import scheduleYaml from "../schedule.yaml?raw";

import { slugify } from "@js/utils.js";
import { ARCANA, FLAG, MAX_RANK } from "@constants";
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

const findDuplicates = (list) =>
    list.filter((entry, i) => list.indexOf(entry) !== i);

const isTheurgy = (name) => skills[name].cost === "Theurgy gauge";

const listSkills = ({ moveset }) => Object.values(moveset).flat();

const getPrerequisites = ({ prerequisite }) => prerequisite ?? {};

const prerequisites = personas.map(getPrerequisites);

describe("arcana.yaml", () => {
    test("holds each Arcana the game has, once", () => {
        const names = arcana.map(({ name }) => name).toSorted();
        const expected = Object.values(ARCANA).toSorted();

        expect(names, "differs from ARCANA in constants.js").toEqual(expected);
    });
});

describe("skills.yaml", () => {
    test("holds only Theurgies and skills a Persona learns", () => {
        const learned = personas.flatMap(listSkills);

        const names = Object.keys(skills);
        const learnable = names.filter((name) => !isTheurgy(name));

        const unlearned = missing(learnable, learned);

        expect(unlearned, "skills no moveset has").toEqual([]);
    });

    test("has two Personas unlock each Theurgy", () => {
        const theurgies = Object.keys(skills).filter(isTheurgy);

        const countUnlockers = (name) =>
            new Set(skills[name].prerequisite?.personas).size;
        const unpaired = theurgies.filter((name) => countUnlockers(name) !== 2);

        expect(unpaired, "Theurgies without two Personas").toEqual([]);
    });

    test("names only Personas personas.yaml has", () => {
        const prerequisites = Object.values(skills).map(getPrerequisites);

        const named = prerequisites.flatMap((entry) => entry.personas ?? []);
        const known = personas.map(({ name }) => name);

        const unknown = missing(named, known);

        expect(unknown, "Personas personas.yaml doesn't have").toEqual([]);
    });

    test("names only activities the Schedule has", () => {
        const { activities } = Timeline.fromYAML(schedule);
        const prerequisites = Object.values(skills).map(getPrerequisites);

        const named = prerequisites.flatMap((entry) => entry.activity ?? []);
        const known = activities.map(({ id }) => id);

        const unknown = missing(named, known);

        expect(unknown, "activities the Schedule doesn't have").toEqual([]);
    });

    test("gives each skill its own address", () => {
        const slugs = Object.keys(skills).map(slugify);
        const duplicates = findDuplicates(slugs);

        expect(duplicates, "addresses more than one skill has").toEqual([]);
    });
});

describe("personas.yaml", () => {
    test("names only Arcana the game has", () => {
        expect(() => personas.map(Persona.fromYAML)).not.toThrow();
    });

    test("names only skills skills.yaml has", () => {
        const named = personas.flatMap(listSkills);
        const known = Object.keys(skills);

        const unknown = missing(named, known);

        expect(unknown, "skills skills.yaml doesn't have").toEqual([]);
    });

    test("gives each Persona its own name", () => {
        const names = personas.map(({ name }) => name);
        const duplicates = findDuplicates(names);

        expect(duplicates, "names more than one Persona has").toEqual([]);
    });

    test("gives each Persona its own address", () => {
        const slugs = personas.map(({ name }) => slugify(name));
        const duplicates = findDuplicates(slugs);

        expect(duplicates, "addresses more than one Persona has").toEqual([]);
    });

    test("names only DLC dlc.yaml has", () => {
        const named = prerequisites.flatMap((entry) => entry.dlc ?? []);
        const known = dlc.map(({ id }) => id);

        const unknown = missing(named, known);

        expect(unknown, "DLC dlc.yaml doesn't have").toEqual([]);
    });

    test("names only bond ranks the Schedule has", () => {
        const { activities } = Timeline.fromYAML(schedule);

        const listBonds = ({ bonds }) => Object.entries(bonds ?? {});
        const neededRanks = prerequisites.flatMap(listBonds);

        const isUnscheduled = ([arcana, rank]) => {
            const hasArcana = (activity) => activity.arcana === arcana;
            const bondActivities = activities.filter(hasArcana);

            return !bondActivities.some((activity) => activity.rank === rank);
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
        const listBonds = ({ bonds }) => Object.entries(bonds ?? {});
        const needsOneBond = (entry) => listBonds(entry).length === 1;
        const isMax = ([, rank]) => rank === MAX_RANK.SOCIAL;

        const onlyBonds = prerequisites.filter(needsOneBond).flatMap(listBonds);
        const rewarding = onlyBonds.filter(isMax).map(([name]) => name);

        const names = arcana.map(({ name }) => name).toSorted();

        expect(rewarding.toSorted(), "bonds rewarding Personas").toEqual(names);
    });
});

describe("schedule.yaml", () => {
    const hasNumber = ({ request }) => request !== undefined;
    const getNumber = ({ request }) => request;

    test("names only Personas personas.yaml has", () => {
        const { days } = Timeline.fromYAML(schedule);
        const activities = days.flatMap((day) => day.activities);

        const named = activities.flatMap((activity) => activity.personas ?? []);
        const known = personas.map(({ name }) => name);

        const unknown = missing(named, known);

        expect(unknown, "Personas personas.yaml doesn't have").toEqual([]);
    });

    test("has a request once in a time slot", () => {
        const { days } = Timeline.fromYAML(schedule);
        const timeSlots = days.flatMap((day) => day.timeSlots);

        const listDuplicates = ({ activities }) => {
            const numbers = activities.filter(hasNumber).map(getNumber);

            return findDuplicates(numbers);
        };

        const duplicates = timeSlots.flatMap(listDuplicates);

        expect(duplicates, "requests a time slot has twice").toEqual([]);
    });

    test("flags a missable request everywhere it appears", () => {
        const { activities } = Timeline.fromYAML(schedule);
        const requests = activities.filter(hasNumber);

        const isMissable = ({ flags }) => flags.includes(FLAG.missable);
        const isUnflagged = (request) => !isMissable(request);

        const missable = new Set(requests.filter(isMissable).map(getNumber));
        const unflagged = new Set(requests.filter(isUnflagged).map(getNumber));

        const partlyFlagged = [...missable.intersection(unflagged)];

        expect(partlyFlagged, "requests only partly flagged").toEqual([]);
    });
});
