<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import * as fixture from "@js/persona/test/fixtures.js";

    import Stats from "../Stats.svelte";

    const { Story } = defineMeta({
        title: "Personas/Stats",
        component: Stats,
        render: inIdentity,
        ...defaultView(),
    });
</script>

{#snippet inIdentity(args)}
    <main>
        <persona data-arcana={args.persona.arcana}>
            <identity>
                <Stats {...args} />
            </identity>
        </persona>
    </main>
{/snippet}

<Story name="Scale of 10" args={{ persona: fixture.pixie }} />
<Story name="Scale of 20" args={{ persona: fixture.arsene }} />
