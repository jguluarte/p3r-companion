<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { Timeline } from "@js/schedule/timeline.js";
    import { raw } from "@js/schedule/test/fixtures.js";

    import Day from "../../schedule/Day.svelte";

    const { Story } = defineMeta({ title: "Tags/Flags" });

    const date = new Date("2009-04-21");
    const evening = [raw.studyTogether, raw.watchMovie, raw.returnNotebook];

    const dayOf = (yaml) => Timeline.fromYAML([yaml]).days[0];

    const day = dayOf({ date, evening });
</script>

<Story name="Flags" asChild>
    <main>
        <month>
            <Day {day} />
        </month>
    </main>
</Story>
