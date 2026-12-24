<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { all as allViewports } from "@viewport";
    import { Persona } from "@js/persona/persona.js";
    import * as fixture from "@js/persona/test/fixtures.js";

    import Moveset from "../Moveset.svelte";

    const { Story } = defineMeta({
        title: "Personas/Moveset",
        component: Moveset,
        render: inPersona,
        parameters: { viewport: { options: allViewports } },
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

{#snippet inPersona(args)}
    <main>
        <persona data-arcana={args.persona.arcana.name}>
            <Moveset {...args} />
        </persona>
    </main>
{/snippet}

<Story name="Innate and learned" args={{ persona: fixture.jackFrost }} />
<Story name="Every type" args={{ persona: everyType }} />
