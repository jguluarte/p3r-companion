<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { TIME_OF_DAY } from "@constants";
    import { Day } from "@js/schedule/timeline.js";

    import DayEntry from "../schedule/Day.svelte";

    const { Story } = defineMeta({ title: "Time of day" });

    const date = new Date("2009-04-21");
    const activities = [{ text: "An activity" }];

    const times = Object.keys(TIME_OF_DAY).map((time) => [time, activities]);

    const day = Day.fromYAML({ date, ...Object.fromEntries(times) });
</script>

<Story name="In a day" asChild>
    <main>
        <month>
            <DayEntry {day} />
        </month>
    </main>
</Story>
