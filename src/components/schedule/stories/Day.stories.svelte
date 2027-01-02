<script module>
    import { defineMeta } from "@storybook/sveltekit";

    import { TIME_OF_DAY } from "@constants";
    import { defaultView } from "@viewport";
    import {
        scheduleEntries,
        createScheduleDay,
    } from "@js/schedule/test/fixtures.js";

    import Day from "../Day.svelte";

    const { Story } = defineMeta({
        title: "schedule/day",
        component: Day,
        render: renderDay,
        ...defaultView(),
    });

    const beforeJune = ({ date }) => date < new Date("2009-06-01");
    const earliestEntries = scheduleEntries.filter(beforeJune);
    const [{ date }] = earliestEntries;

    const anActivity = { text: "An activity" };
    const placeholder = (time) => ({ date, time, rawActivity: anActivity });

    const findEarliestEntry = (time) =>
        earliestEntries.find((entry) => entry.time === time) ??
        placeholder(time);

    const everyTimeOfDay = createScheduleDay(
        ...Object.keys(TIME_OF_DAY).map(findEarliestEntry),
    );
</script>

{#snippet renderDay(args)}
    <main>
        <month>
            <Day {...args} />
        </month>
    </main>
{/snippet}

<Story name="Every time of day" args={{ day: everyTimeOfDay }} />
