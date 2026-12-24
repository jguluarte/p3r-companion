<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { all as allViewports } from "@viewport";
    import * as fixture from "@js/persona/test/fixtures.js";

    import Stats from "../Stats.svelte";

    const { Story } = defineMeta({
        title: "Personas/Stats",
        component: Stats,
        render: inPersona,
        parameters: { viewport: { options: allViewports } },
    });
</script>

{#snippet inPersona(args)}
    <main>
        <persona data-arcana={args.persona.arcana.name}>
            <Stats {...args} />
        </persona>
    </main>
{/snippet}

<Story name="Scale of 10" args={{ persona: fixture.pixie }} />
<Story name="Scale of 20" args={{ persona: fixture.arsene }} />
