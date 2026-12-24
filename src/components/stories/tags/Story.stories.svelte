<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { all as allViewports } from "@viewport";
    import { Timeline } from "@js/schedule/timeline.js";

    import Day from "../../schedule/Day.svelte";

    const { Story } = defineMeta({
        title: "Tags/Story",
        parameters: { viewport: { options: allViewports } },
    });

    const date = new Date("2009-04-21");
    const evening = [{ story: true, text: "A story event" }];

    const dayOf = (yaml) => Timeline.fromYAML([yaml]).days[0];

    const day = dayOf({ date, evening });
</script>

<Story name="Story" asChild>
    <main>
        <month>
            <Day {day} />
        </month>
    </main>
</Story>
