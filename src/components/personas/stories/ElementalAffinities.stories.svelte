<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { AFFINITY, ELEMENT } from "@constants";
    import { Persona } from "@js/persona/persona.js";
    import { pixie, blackFrost, raw } from "@js/persona/test/fixtures.js";

    import PersonaList from "../PersonaList.svelte";
    import ElementalAffinities from "../ElementalAffinities.svelte";

    import heart from "../../../stamps/heart.svg?url";
    import shield from "../../../stamps/shield.svg?url";
    import noSign from "../../../stamps/no-sign.svg?url";
    import rebound from "../../../stamps/rebound.svg?url";
    import brokenStar from "../../../stamps/broken-star.svg?url";
    import heartAsDrawn from "../../../stamps/as-drawn/heart.svg?url";
    import shieldAsDrawn from "../../../stamps/as-drawn/shield.svg?url";
    import noSignAsDrawn from "../../../stamps/as-drawn/no-sign.svg?url";
    import reboundAsDrawn from "../../../stamps/as-drawn/rebound.svg?url";
    import brokenStarAsDrawn from "../../../stamps/as-drawn/broken-star.svg?url";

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

    const stamp = (affinity, asDrawn, refined) => ({
        affinity,
        asDrawn,
        refined,
    });

    const stamps = [
        stamp(AFFINITY.weak, brokenStarAsDrawn, brokenStar),
        stamp(AFFINITY.resist, shieldAsDrawn, shield),
        stamp(AFFINITY.null, noSignAsDrawn, noSign),
        stamp(AFFINITY.repel, reboundAsDrawn, rebound),
        stamp(AFFINITY.drain, heartAsDrawn, heart),
    ];

    // a large proof, then the sizes a stamp is seen at in a list
    const proofSizes = [64, 20, 16];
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

{#snippet proof(drawing)}
    <proof>
        {#each proofSizes as size (size)}
            <img src={drawing} width={size} height={size} alt="" />
        {/each}
    </proof>
{/snippet}

<Story name="Stamps, as drawn and refined" asChild>
    <main>
        <stamp-sheet>
            <heading>As drawn</heading>
            <heading>Refined</heading>

            {#each stamps as stamp (stamp.affinity)}
                <affinity>{stamp.affinity}</affinity>
                {@render proof(stamp.asDrawn)}
                {@render proof(stamp.refined)}
            {/each}
        </stamp-sheet>
    </main>
</Story>
