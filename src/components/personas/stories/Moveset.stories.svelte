<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { Persona } from "@js/persona/persona.js";
    import * as fixture from "@js/persona/test/fixtures.js";

    import Moveset from "../Moveset.svelte";

    const { Story } = defineMeta({
        title: "Personas/Moveset",
        component: Moveset,
        render: inBattle,
        ...defaultView(),
    });

    const everyType = Persona.fromYAML({
        ...fixture.raw.jackFrost,
        moveset: {
            innate: ["Power Slash", "Sonic Punch", "Single Shot"],
            5: ["Agi", "Bufu", "Zio", "Garu"],
            10: ["Kouha", "Eiha", "Life Drain"],
            15: ["Pulinpa", "Dia", "Tarukaja", "Ice Boost"],
        },
    });
</script>

{#snippet inBattle(args)}
    <main>
        <persona data-arcana={args.persona.arcana}>
            <battle>
                <Moveset {...args} />
            </battle>
        </persona>
    </main>
{/snippet}

<Story name="Innate and learned" args={{ persona: fixture.jackFrost }} />
<Story name="Every type" args={{ persona: everyType }} />
