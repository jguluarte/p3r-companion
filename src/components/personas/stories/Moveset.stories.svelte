<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import * as fixture from "@js/persona/test/fixtures.js";

    import Moveset from "../Moveset.svelte";

    const { Story } = defineMeta({
        title: "Personas/Moveset",
        component: Moveset,
        render: inPersona,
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
