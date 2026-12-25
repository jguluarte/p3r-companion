import { z } from "zod";

import { listify } from "@js/utils.js";
import { AFFINITY, ARCANA, ELEMENT, MAX_RANK, STAT } from "@constants";

const OneTo99 = z.int().min(1).max(99);

const InnateOrLevel = z.union([z.literal("innate"), OneTo99]);

const SkillNames = listify(z.string());

const isEachOnce = (recipe) => new Set(recipe).size === recipe.length;

// prettier-ignore
const Recipe = z.array(z.string())
    .min(2)
    .refine(isEachOnce, "an ingredient is written twice");

const BondRank = z.int().min(1).max(MAX_RANK.SOCIAL);

const isOneArcana = (bond) => Object.keys(bond).length === 1;

// prettier-ignore
const NeededRank = z.partialRecord(z.enum(ARCANA), BondRank)
    .refine(isOneArcana, "each bond entry names one Arcana");

const Prerequisite = z.union([
    z.strictObject({ dlc: z.string() }),
    z.strictObject({ bond: z.array(NeededRank).min(1) }),
]);

function refuseRecipeWithItself(persona, ctx) {
    if (persona.recipe?.includes(persona.name)) {
        ctx.addIssue(`${persona.name}'s recipe has ${persona.name}`);
    }
}

function requireKnownIngredients(personas, ctx) {
    const names = new Set(personas.map((persona) => persona.name));
    const ingredients = personas.flatMap((persona) => persona.recipe ?? []);

    for (const ingredient of ingredients) {
        if (!names.has(ingredient)) {
            ctx.addIssue(`${ingredient} is in a recipe and isn't a Persona`);
        }
    }
}

// prettier-ignore
export const Persona = z.object({
    name: z.string(),
    level: OneTo99,
    arcana: z.enum(ARCANA),

    recipe: Recipe.optional(),
    prerequisite: z.array(Prerequisite).default([]),
    heart_item: z.string().optional(),

    stats: z.record(z.enum(STAT), OneTo99),
    defenses: z.partialRecord(z.enum(ELEMENT), z.enum(AFFINITY)),

    moveset: z.record(InnateOrLevel, SkillNames),
}).superRefine(refuseRecipeWithItself);

// prettier-ignore
export const EveryPersona = z.array(Persona).superRefine(requireKnownIngredients);
