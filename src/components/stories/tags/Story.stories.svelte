<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { Timeline } from "@js/schedule/timeline.js";

    import Day from "../../schedule/Day.svelte";

    const { Story } = defineMeta({ title: "Tags/Story" });

    const date = new Date("2009-04-21");
    const evening = [{ forced: true, text: "A story event" }];

    const [day] = Timeline.fromYAML([{ date, evening }]).days;
</script>

<Story name="Story" asChild>
    <main>
        <month>
            <Day {day} />
        </month>
    </main>
</Story>
