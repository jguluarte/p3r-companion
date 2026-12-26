<script module>
    import personasYaml from "@data/personas.yaml?raw";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { Persona } from "@js/persona/persona.js";

    import PersonaList from "../PersonaList.svelte";

    const { Story } = defineMeta({
        title: "Personas/PersonaList",
        component: PersonaList,
        render: inMain,
        ...defaultView(),
    });

    const byLevel = (first, second) => first.level - second.level;

    // a Persona's defenses hold only the affinities that aren't normal
    const affinitiesShownBy = (persona) =>
        Object.entries(persona.defenses).map(
            ([element, affinity]) => `${element} ${affinity}`,
        );

    function earliestShowingEveryAffinity(personas) {
        const unseen = new Set(personas.flatMap(affinitiesShownBy));
        const earliest = [];

        for (const persona of personas.toSorted(byLevel)) {
            const affinities = affinitiesShownBy(persona);
            if (!affinities.some((a) => unseen.has(a))) continue;

            earliest.push(persona);
            affinities.forEach((a) => unseen.delete(a));
        }

        return earliest;
    }

    const everyPersona = Persona.everyFromYAML(personasYaml);
    const baseGame = everyPersona.filter((p) => !p.isDLC);
    const personas = earliestShowingEveryAffinity(baseGame);
</script>

{#snippet inMain(args)}
    <main>
        <PersonaList {...args} />
    </main>
{/snippet}

<Story name="Default" args={{ personas }} />

<Story name="No Persona" args={{ personas: [] }} />
