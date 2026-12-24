<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import * as fixture from "@js/persona/test/fixtures.js";

    import Stats from "../personas/Stats.svelte";

    const { Story } = defineMeta({ title: "Persona page", ...defaultView() });
</script>

<Story name="Arcana colours" asChild>
    <main>
        {#each page.data.arcana.values() as arcana (arcana)}
            <persona data-arcana={arcana.name}>
                <header>
                    <arcana>{arcana.name}</arcana>
                </header>

                <Stats persona={fixture.pixie} />
            </persona>
        {/each}
    </main>
</Story>
