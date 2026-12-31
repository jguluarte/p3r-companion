<script module>
    import { defineMeta } from "@storybook/sveltekit";

    import { defaultView } from "@viewport";
    import {
        SORT,
        AFFINITY,
        SKILL_COLUMN,
        RESISTIBLE_ELEMENT,
    } from "@constants";
    import { Persona } from "@js/persona/persona.js";
    import { pixie, blackFrost, raw } from "@js/persona/test/fixtures.js";
    import { skillsPage } from "@routes/skills/stories/SkillsPage.stories.svelte";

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
    const physical = [slash, strike, pierce];

    const createPhysicalPixie = (affinity) => {
        const defenses = physical.map((element) => [element, affinity]);

        return Persona.fromYAML({
            ...raw.pixie,
            name: `Pixie, ${affinity} to physical`,
            defenses: Object.fromEntries(defenses),
        });
    };

    const physicalPixies = Object.values(AFFINITY).map(createPhysicalPixie);

    const earliestSkills = [...skillsPage.data.skills.values()];
    const isPhysical = (skill) => physical.includes(skill.type);
    const physicalSkills = earliestSkills.filter(isPhysical);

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

<Story name="Each affinity on Slash, Strike and Pierce, at every size" asChild>
    <main>
        <section>
            <header>Personas list</header>

            <PersonaList personas={physicalPixies} />
        </section>

        <section>
            <header>Persona page</header>

            {#each physicalPixies as persona (persona.name)}
                <ElementalAffinities {persona} />
            {/each}
        </section>

        <section>
            <header>Skills list</header>

            <SkillList skills={physicalSkills} sort={byName} />
        </section>
    </main>
</Story>
