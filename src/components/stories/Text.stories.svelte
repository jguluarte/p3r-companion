<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { Timeline } from "@js/schedule/timeline.js";
    import { april21 } from "@js/schedule/test/fixtures.js";

    import Month from "../schedule/Month.svelte";

    const { Story } = defineMeta({ title: "Text" });

    const [april] = Timeline.fromYAML([april21]).months;
</script>

<Story name="Titles" asChild>
    <main>
        <section>
            <header>Personas</header>
        </section>

        <Month month={april} />
    </main>
</Story>
