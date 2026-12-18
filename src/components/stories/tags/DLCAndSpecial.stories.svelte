<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import jsyaml from "js-yaml";
    import arcanaYaml from "@data/arcana.yaml?raw";

    import { Arcana } from "@js/arcana/arcana.js";

    const { Story } = defineMeta({
        title: "Tags/DLC and Special",
        render: inList,
    });

    const [firstArcana] = jsyaml.load(arcanaYaml).map(Arcana.fromYAML);

    const dlc = { class: "dlc", text: "DLC" };
    const special = { class: "fusion", text: "Special" };
</script>

{#snippet inList(args)}
    <main>
        <persona-list>
            {#each args.tags as tag (tag.class)}
                <persona data-arcana={firstArcana.name}>
                    <tags><tag class={tag.class}>{tag.text}</tag></tags>
                </persona>
            {/each}
        </persona-list>
    </main>
{/snippet}

<Story name="All" args={{ tags: [dlc, special] }} />
<Story name="DLC" args={{ tags: [dlc] }} />
<Story name="Special" args={{ tags: [special] }} />
