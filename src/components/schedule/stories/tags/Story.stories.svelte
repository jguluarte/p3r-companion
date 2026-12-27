<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { Timeline } from "@js/schedule/timeline.js";

    import Day from "../../Day.svelte";

    const { Story } = defineMeta({
        title: "schedule/Tags/Story",
        ...defaultView(),
    });

    const date = new Date("2009-04-21");
    const evening = [{ story: true, text: "A story event" }];

    const dayOf = (yaml) => Timeline.fromYAML([yaml]).days[0];

    const day = dayOf({ date, evening });
</script>

<Story name="Default" asChild>
    <main>
        <month>
            <Day {day} />
        </month>
    </main>
</Story>
