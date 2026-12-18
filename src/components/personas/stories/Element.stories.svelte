<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { AFFINITY, ELEMENT } from "@constants";

    import Element from "../Element.svelte";

    const { Story } = defineMeta({
        title: "Personas/Element",
        component: Element,
        render: inAffinities,
        args: { element: ELEMENT.ICE },
    });
</script>

{#snippet inAffinities(args)}
    <main>
        <persona>
            <elemental-affinities>
                <Element {...args} />
            </elemental-affinities>
        </persona>
    </main>
{/snippet}

<Story name="Normal" args={{ affinity: AFFINITY.NORMAL }} />
<Story name="Weak" args={{ affinity: AFFINITY.WEAK }} />
<Story name="Resist" args={{ affinity: AFFINITY.RESIST }} />
<Story name="Null" args={{ affinity: AFFINITY.NULL }} />
<Story name="Repel" args={{ affinity: AFFINITY.REPEL }} />
<Story name="Drain" args={{ affinity: AFFINITY.DRAIN }} />
