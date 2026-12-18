<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import jsyaml from "js-yaml";
    import arcanaYaml from "@data/arcana.yaml?raw";

    import { Arcana } from "@js/arcana/arcana.js";
    import { AFFINITY, ELEMENT } from "@constants";

    import Element from "../../personas/Element.svelte";

    const { Story } = defineMeta({
        title: "Tags/Affinities",
        render: inListAndPage,
    });

    const [firstArcana] = jsyaml.load(arcanaYaml).map(Arcana.fromYAML);
</script>

{#snippet inListAndPage(args)}
    <main>
        <persona-list>
            {#each args.affinities as affinity (affinity)}
                <persona data-arcana={firstArcana.name}>
                    <elemental-affinities>
                        <Element element={ELEMENT.ICE} {affinity} />
                    </elemental-affinities>
                </persona>
            {/each}
        </persona-list>

        {#each args.affinities as affinity (affinity)}
            <persona>
                <elemental-affinities>
                    <Element element={ELEMENT.ICE} {affinity} />
                </elemental-affinities>
            </persona>
        {/each}
    </main>
{/snippet}

<Story name="All" args={{ affinities: Object.values(AFFINITY) }} />
<Story name="Normal" args={{ affinities: [AFFINITY.NORMAL] }} />
<Story name="Weak" args={{ affinities: [AFFINITY.WEAK] }} />
<Story name="Resist" args={{ affinities: [AFFINITY.RESIST] }} />
<Story name="Null" args={{ affinities: [AFFINITY.NULL] }} />
<Story name="Repel" args={{ affinities: [AFFINITY.REPEL] }} />
<Story name="Drain" args={{ affinities: [AFFINITY.DRAIN] }} />
