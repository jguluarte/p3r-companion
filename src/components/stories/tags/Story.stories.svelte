<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { screens } from "@screens";
    import { Timeline } from "@js/schedule/timeline.js";

    import Day from "../../schedule/Day.svelte";

    const { Story } = defineMeta({
        title: "Tags/Story",
        parameters: { viewport: { options: screens } },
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
