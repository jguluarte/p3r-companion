<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { AFFINITY, RESISTIBLE_ELEMENT } from "@constants";
    import { Persona } from "@js/persona/persona.js";
    import { pixie, blackFrost, raw } from "@js/persona/test/fixtures.js";

    import Element from "../Element.svelte";
    import PersonaList from "../PersonaList.svelte";
    import ElementalAffinities from "../ElementalAffinities.svelte";

    const { Story } = defineMeta({
        title: "Personas/ElementalAffinities",
        component: ElementalAffinities,
        render: inBattle,
        ...defaultView(),
    });

    const pixieWith = (affinity) => {
        const defenses = Object.values(RESISTIBLE_ELEMENT).map(
            (element) => [element, affinity],
        );

        return Persona.fromYAML({
            ...raw.pixie,
            name: `Pixie, ${affinity} to all`,
            defenses: Object.fromEntries(defenses),
        });
    };

    const pixies = Object.values(AFFINITY).map(pixieWith);

    const stamped = {
        [RESISTIBLE_ELEMENT.fire]: AFFINITY.weak,
        [RESISTIBLE_ELEMENT.ice]: AFFINITY.resist,
        [RESISTIBLE_ELEMENT.elec]: AFFINITY.null,
        [RESISTIBLE_ELEMENT.wind]: AFFINITY.repel,
        [RESISTIBLE_ELEMENT.light]: AFFINITY.drain,
    };

    const stamps = Object.entries(stamped).map(
        ([element, affinity]) => ({ element, affinity }),
    );

    const pixieWithEachStamp = (name) =>
        Persona.fromYAML({ ...raw.pixie, name, defenses: stamped });

    const asDrawn = pixieWithEachStamp("Pixie, as the stamps were drawn");
    const refined = pixieWithEachStamp("Pixie, with the stamps refined");
</script>

{#snippet inBattle(args)}
    <main>
        <persona data-arcana={args.persona.arcana}>
            <battle>
                <ElementalAffinities {...args} />
            </battle>
        </persona>
    </main>
{/snippet}

<Story name="Weak and resist" args={{ persona: pixie }} />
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

{#snippet eachStamp()}
    {#each stamps as stamp (stamp.affinity)}
        <Element {...stamp} />
    {/each}
{/snippet}

<Story name="The stamps as drawn beside the refined ones" asChild>
    <main>
        <original-stamps>
            <PersonaList personas={[asDrawn]} />
        </original-stamps>

        <PersonaList personas={[refined]} />

        <persona data-arcana={pixie.arcana}>
            <battle>
                <title>As drawn</title>

                <original-stamps>
                    <ElementalAffinities persona={asDrawn} />
                    <enlarged-stamps>{@render eachStamp()}</enlarged-stamps>
                </original-stamps>

                <title>Refined</title>

                <ElementalAffinities persona={refined} />
                <enlarged-stamps>{@render eachStamp()}</enlarged-stamps>
            </battle>
        </persona>
    </main>
</Story>
