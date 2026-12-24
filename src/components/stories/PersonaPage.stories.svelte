<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import jsyaml from "js-yaml";
    import arcanaYaml from "@data/arcana.yaml?raw";

    import { Arcana } from "@js/arcana/arcana.js";
    import { all as allViewports } from "@viewport";
    import * as fixture from "@js/persona/test/fixtures.js";

    import Stats from "../personas/Stats.svelte";

    const { Story } = defineMeta({
        title: "Persona page",
        parameters: { viewport: { options: allViewports } },
    });

    const arcanas = jsyaml.load(arcanaYaml).map(Arcana.fromYAML);
</script>

<Story name="Arcana colours" asChild>
    <main>
        {#each arcanas as arcana (arcana)}
            <persona data-arcana={arcana.name}>
                <header>
                    <arcana>{arcana.name}</arcana>
                </header>

                <Stats persona={fixture.pixie} />
            </persona>
        {/each}
    </main>
</Story>
