<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { AFFINITY, ELEMENT, RESISTIBLE_ELEMENT } from "@constants";
    import { Persona } from "@js/persona/persona.js";
    import { pixie, blackFrost, raw } from "@js/persona/test/fixtures.js";

    import PersonaList from "../PersonaList.svelte";
    import ElementalAffinities from "../ElementalAffinities.svelte";

    import heart from "../../../stamps/heart.svg?raw";
    import shield from "../../../stamps/shield.svg?raw";
    import noSign from "../../../stamps/no-sign.svg?raw";
    import rebound from "../../../stamps/rebound.svg?raw";
    import brokenStar from "../../../stamps/broken-star.svg?raw";
    import firstHeart from "../../../stamps/originals/heart.svg?raw";
    import firstShield from "../../../stamps/originals/shield.svg?raw";
    import firstNoSign from "../../../stamps/originals/no-sign.svg?raw";
    import firstRebound from "../../../stamps/originals/rebound.svg?raw";
    import firstBrokenStar from "../../../stamps/originals/broken-star.svg?raw";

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

    const stamps = {
        [AFFINITY.weak]: { firstDrawn: firstBrokenStar, refined: brokenStar },
        [AFFINITY.resist]: { firstDrawn: firstShield, refined: shield },
        [AFFINITY.null]: { firstDrawn: firstNoSign, refined: noSign },
        [AFFINITY.repel]: { firstDrawn: firstRebound, refined: rebound },
        [AFFINITY.drain]: { firstDrawn: firstHeart, refined: heart },
    };

    const sizes = ["list", "page", "large"];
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

{#snippet drawn(svg)}
    <drawing>
        {#each sizes as size (size)}
            <stamp data-size={size}>{@html svg}</stamp>
        {/each}
    </drawing>
{/snippet}

{#snippet bothDrawings(args)}
    <main>
        <stamp-drawings data-element={args.element}>
            <heading>As first drawn</heading>
            <heading>Refined</heading>

            {#each Object.entries(stamps) as [affinity, stamp] (affinity)}
                <affinity>{affinity}</affinity>
                {@render drawn(stamp.firstDrawn)}
                {@render drawn(stamp.refined)}
            {/each}
        </stamp-drawings>
    </main>
{/snippet}

<Story
    name="Each stamp as first drawn and refined"
    template={bothDrawings}
    args={{ element: ELEMENT.strike }}
/>
