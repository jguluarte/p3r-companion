<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { screens } from "@screens";
    import { TIME_OF_DAY } from "@constants";
    import * as model from "@js/schedule/timeline.js";

    import Day from "../schedule/Day.svelte";

    const { Story } = defineMeta({
        title: "Time of day",
        parameters: { viewport: { options: screens } },
    });

    const date = new Date("2009-04-21");
    const activities = [{ text: "An activity" }];

    const times = Object.keys(TIME_OF_DAY).map((time) => [time, activities]);

    const day = model.Day.fromYAML({ date, ...Object.fromEntries(times) });
</script>

<Story name="In a day" asChild>
    <main>
        <month>
            <Day {day} />
        </month>
    </main>
</Story>
