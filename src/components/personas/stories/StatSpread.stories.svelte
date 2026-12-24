<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import * as fixture from "@js/persona/test/fixtures.js";

    import StatSpread from "../StatSpread.svelte";

    const { Story } = defineMeta({
        title: "Personas/StatSpread",
        component: StatSpread,
        render: inPersonaDetail,
    });
</script>

{#snippet inPersonaDetail(args)}
    <main>
        <persona-detail data-arcana={args.persona.arcana.name}>
            <sections>
                <StatSpread {...args} />
            </sections>
        </persona-detail>
    </main>
{/snippet}

<Story name="Scale of 10" args={{ persona: fixture.pixie }} />
<Story name="Scale of 20" args={{ persona: fixture.arsene }} />
