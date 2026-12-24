<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { everyArcana } from "@js/arcana/arcana.js";
    import * as fixture from "@js/persona/test/fixtures.js";

    import Stats from "../personas/Stats.svelte";

    const { Story } = defineMeta({ title: "Persona page" });

    const arcanas = everyArcana();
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
