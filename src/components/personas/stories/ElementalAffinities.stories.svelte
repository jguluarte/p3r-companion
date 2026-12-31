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
    import SkillList from "@components/skills/SkillList.svelte";
    import ElementalAffinities from "../ElementalAffinities.svelte";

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

    const createPhysicalPixie = (affinity) =>
        Persona.fromYAML({
            ...raw.pixie,
            name: `Pixie, ${affinity}`,
            defenses: {
                [RESISTIBLE_ELEMENT.slash]: affinity,
                [RESISTIBLE_ELEMENT.strike]: affinity,
                [RESISTIBLE_ELEMENT.pierce]: affinity,
            },
        });

    const physicalPixies = Object.values(AFFINITY).map(createPhysicalPixie);

    const physicalSkillNames = ["Power Slash", "Bash", "Single Shot"];
    const findSkill = (name) => page.data.skills.get(name);
    const byName = { column: SKILL_COLUMN.name, direction: SORT.ascending };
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
    name="Slash and Strike beside Pierce, at each size the page draws"
    asChild
>
    <main>
        <section>
            <header>Persona page</header>

            {#each physicalPixies as persona (persona.name)}
                <ElementalAffinities {persona} />
            {/each}
        </section>

        <section>
            <header>Personas list</header>

            <PersonaList personas={physicalPixies} />
        </section>

        <section>
            <header>Skills list</header>

            <SkillList
                skills={physicalSkillNames.map(findSkill)}
                sort={byName}
            />
        </section>
    </main>
</Story>
