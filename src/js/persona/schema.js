import { z } from "zod";

import { listify } from "@js/utils.js";
import { AFFINITY, ARCANA, ELEMENT, INHERITANCE, STAT } from "@constants";

const OneTo99 = z.int().min(1).max(99);

const InnateOrLevel = z.union([z.literal("innate"), OneTo99]);

const SkillNames = listify(z.string());

const isEachOnce = (recipe) => new Set(recipe).size === recipe.length;

const Recipe = z
    .array(z.string())
    .min(2)
    .refine(isEachOnce, "an ingredient is written twice");

const Prerequisite = z.strictObject({ dlc: z.string() });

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

export const Schema = z
    .object({
        name: z.string(),
        level: OneTo99,
        arcana: z.enum(ARCANA),

        recipe: Recipe.optional(),
        prerequisite: z.array(Prerequisite).default([]),
        inheritance: z.enum(INHERITANCE),

        stats: z.record(z.enum(STAT), OneTo99),
        defenses: z.partialRecord(z.enum(ELEMENT), z.enum(AFFINITY)),

        moveset: z.record(InnateOrLevel, SkillNames),
    })
    .superRefine(refuseRecipeWithItself);

export const EveryPersona = z
    .array(Schema)
    .superRefine(requireKnownIngredients);
