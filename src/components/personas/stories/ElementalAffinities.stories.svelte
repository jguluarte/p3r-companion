<script module>
    import { defineMeta } from "@storybook/sveltekit";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import {
        SORT,
        AFFINITY,
        SKILL_COLUMN,
        RESISTIBLE_ELEMENT,
    } from "@constants";
    import { Persona } from "@js/persona/persona.js";
    import { pixie, blackFrost, raw } from "@js/persona/test/fixtures.js";

    import PersonaList from "../PersonaList.svelte";
    import ElementalAffinities from "../ElementalAffinities.svelte";
    import SkillList from "@components/skills/SkillList.svelte";

    const { Story } = defineMeta({
        title: "personas/detail/elementalAffinities",
        component: ElementalAffinities,
        render: renderAffinities,
        ...defaultView(),
    });

    const createPixie = (affinity) => {
        const defenses = Object.values(RESISTIBLE_ELEMENT).map(
            (element) => [element, affinity],
        );

        return Persona.fromYAML({
            ...raw.pixie,
            name: `Pixie, ${affinity} to all`,
            defenses: Object.fromEntries(defenses),
        });
    };

    const pixies = Object.values(AFFINITY).map(createPixie);

    const { slash, strike, pierce } = RESISTIBLE_ELEMENT;

    const createPhysicalPixie = (affinity) =>
        Persona.fromYAML({
            ...raw.pixie,
            name: `Pixie, ${affinity}`,
            defenses: {
                [slash]: affinity,
                [strike]: affinity,
                [pierce]: affinity,
            },
        });

    const physicalPixies = Object.values(AFFINITY).map(createPhysicalPixie);

    const findSkill = (name) => page.data.skills.get(name);
</script>

{#snippet renderAffinities(args)}
    <main>
        <persona data-arcana={args.persona.arcana}>
            <battle>
                <ElementalAffinities {...args} />
            </battle>
        </persona>
    </main>
{/snippet}

<Story name="Default" args={{ persona: pixie }} />
<Story name="Null, drain, weak and repel" args={{ persona: blackFrost }} />

{#snippet everyAffinity()}
    <main>
        <persona data-arcana={pixie.arcana}>
            <battle>
                {#each pixies as persona (persona.name)}
                    <ElementalAffinities {persona} />
                {/each}
            </battle>
        </persona>
    </main>
{/snippet}

<Story name="Each affinity on every element" template={everyAffinity} />

<Story name="Each affinity on every element, in the list" asChild>
    <main>
        <PersonaList personas={pixies} />
    </main>
</Story>

<Story
    name="Each affinity on Slash, Strike and Pierce, and a skill of each"
    asChild
>
    <main>
        <PersonaList personas={physicalPixies} />

        {#each physicalPixies as persona (persona.name)}
            <ElementalAffinities {persona} />
        {/each}

        <SkillList
            skills={["Power Slash", "Bash", "Single Shot"].map(findSkill)}
            sort={{ column: SKILL_COLUMN.type, direction: SORT.ascending }}
        />
    </main>
</Story>
