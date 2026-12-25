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

const BondRank = z.int().min(1).max(MAX_RANK.SOCIAL).optional();

const bondTypes = Object.values(ARCANA).map((arcana) => [arcana, BondRank]);

const Prerequisite = z.strictObject({
    dlc: z.string().optional(),
    activity: listify(z.string()).optional(),
    note: z.string().optional(),
    ...Object.fromEntries(bondTypes),
});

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
export const Persona = z.strictObject({
    name: z.string(),
    level: OneTo99,
    arcana: z.enum(ARCANA),

    recipe: Recipe.optional(),
    prerequisite: Prerequisite.default({}),
    heart_item: z.string().optional(),

    stats: z.record(z.enum(STAT), OneTo99),
    defenses: z.partialRecord(z.enum(ELEMENT), z.enum(AFFINITY)),

    moveset: z.record(InnateOrLevel, SkillNames),

    sources: z.array(z.url()).optional(),
}).superRefine(refuseRecipeWithItself);

// prettier-ignore
export const EveryPersona = z.array(Persona).superRefine(requireKnownIngredients);
