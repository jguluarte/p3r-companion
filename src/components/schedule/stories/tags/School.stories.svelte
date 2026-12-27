<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { Timeline } from "@js/schedule/timeline.js";
    import { raw } from "@js/schedule/test/fixtures.js";

    import Day from "@components/schedule/Day.svelte";

    const { Story } = defineMeta({
        title: "schedule/tags/locations",
        ...defaultView(),
    });

    const date = new Date("2009-04-21");

    const evening = [
        raw.stayAwake,
        raw.studyTogether,
        raw.buyTakoyaki,
        raw.storyBattle,
    ];

    const [day] = Timeline.fromYAML([{ date, evening }]).days;
</script>

<Story name="School beside the other locations and Academics" asChild>
    <main>
        <month>
            <Day {day} />
        </month>
    </main>
</Story>
