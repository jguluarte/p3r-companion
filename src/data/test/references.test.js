import jsyaml from "js-yaml";
import { describe, expect, test } from "vitest";

import arcanaYaml from "@data/arcana.yaml?raw";
import skillsYaml from "@data/skills.yaml?raw";
import dlcYaml from "@data/dlc_packs.yaml?raw";
import personasYaml from "@data/personas.yaml?raw";
import scheduleYaml from "@data/schedule.yaml?raw";
import socialBondsYaml from "@data/social_bonds.yaml?raw";

import { ARCANA } from "@constants";
import { Persona } from "@js/persona/persona.js";
import { Social } from "@js/schedule/activity.js";
import { Timeline } from "@js/schedule/timeline.js";
import { SocialBond } from "@js/social_bond/social_bond.js";

const dlc = jsyaml.load(dlcYaml);
const arcana = jsyaml.load(arcanaYaml);
const skills = jsyaml.load(skillsYaml);
const personas = jsyaml.load(personasYaml);
const schedule = jsyaml.load(scheduleYaml);
const socialBonds = jsyaml.load(socialBondsYaml);

const missing = (named, known) => [
    ...new Set(named).difference(new Set(known)),
];

const isTheurgy = (name) => skills[name].cost === "Theurgy gauge";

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

    test("names only DLC packs dlc_packs.yaml has", () => {
        const named = personas.map((persona) => persona.dlc).filter(Boolean);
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

describe("social_bonds.yaml", () => {
    const { activities } = Timeline.fromYAML(schedule);

    test("gives each Arcana one bond", () => {
        const named = socialBonds.map(({ arcana }) => arcana);
        const repeated = named.filter((name, i) => named.indexOf(name) !== i);

        expect(repeated, "Arcana more than one bond has").toEqual([]);
    });

    test("holds a bond for each Arcana on the Schedule's social lines", () => {
        const social = activities.filter((line) => line instanceof Social);

        const scheduled = social.map(({ arcana }) => arcana);
        const named = socialBonds.map(({ arcana }) => arcana);

        const unbonded = missing(scheduled, named);

        expect(unbonded, "Arcana on the Schedule with no bond").toEqual([]);
    });

    test("has each bond's rank 1 and rank 10 on the Schedule", () => {
        const firstAndLast = new Set([1, SocialBond.MAX_RANK]);

        const ranksOf = (yaml) => {
            const bond = SocialBond.fromYAML(yaml, activities);

            return new Set(bond.rankUps.map(({ rank }) => rank));
        };

        const incomplete = socialBonds
            .filter((yaml) => !ranksOf(yaml).isSupersetOf(firstAndLast))
            .map(({ arcana }) => arcana);

        expect(incomplete, "bonds without rank 1 or 10 on it").toEqual([]);
    });

    test("rewards only Personas personas.yaml has", () => {
        const named = socialBonds.map(({ reward }) => reward.persona);
        const known = personas.map(({ name }) => name);

        const unknown = missing(named, known);

        expect(unknown, "Personas personas.yaml doesn't have").toEqual([]);
    });
});
