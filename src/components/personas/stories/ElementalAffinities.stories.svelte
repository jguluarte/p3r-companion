<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { AFFINITY, ELEMENT } from "@constants";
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
        const defenses = Object.values(ELEMENT).map(
            (element) => [element, affinity],
        );

        return Persona.fromYAML({
            ...raw.pixie,
            name: `Pixie, ${affinity} to all`,
            defenses: Object.fromEntries(defenses),
        });
    };

    const pixies = Object.values(AFFINITY).map(pixieWith);

    const stamped = Object.values(AFFINITY).filter(
        (affinity) => affinity !== AFFINITY.normal,
    );

    // each stamp as drawn and as refined, large, then at the sizes the page
    // draws it
    const proofs = [
        { size: "large", isAsDrawn: true, heading: "As drawn, large" },
        { size: "large", isAsDrawn: false, heading: "Refined, large" },
        { size: "page", isAsDrawn: true, heading: "As drawn, on a page" },
        { size: "page", isAsDrawn: false, heading: "Refined, on a page" },
        { size: "list", isAsDrawn: true, heading: "As drawn, in the list" },
        { size: "list", isAsDrawn: false, heading: "Refined, in the list" },
    ];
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

<Story
    name="Each affinity on every element, in the list, with a shaded icon"
    asChild
>
    <main>
        <shaded-icons>
            <PersonaList personas={pixies} />
        </shaded-icons>
    </main>
</Story>

{#snippet stampProofs({ element })}
    <main>
        <stamp-proofs>
            {#each proofs as proof (proof.heading)}
                <proof data-size={proof.size} data-as-drawn={proof.isAsDrawn}>
                    <heading>{proof.heading}</heading>

                    {#each stamped as affinity (affinity)}
                        <Element {element} {affinity} />
                    {/each}
                </proof>
            {/each}
        </stamp-proofs>
    </main>
{/snippet}

<Story
    name="Each stamp as drawn and as refined"
    template={stampProofs}
    args={{ element: ELEMENT.fire }}
    argTypes={{
        element: { control: "select", options: Object.values(ELEMENT) },
    }}
/>
