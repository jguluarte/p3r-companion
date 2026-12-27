<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { TIME_OF_DAY } from "@constants";
    import { defaultView } from "@viewport";
    import { dayOf, scheduleLines } from "@js/schedule/test/fixtures.js";

    import Day from "../Day.svelte";

    const { Story } = defineMeta({
        title: "schedule/day",
        component: Day,
        render: inMonth,
        ...defaultView(),
    });

    const beforeJune = ({ date }) => date < new Date("2009-06-01");
    const earliestLines = scheduleLines.filter(beforeJune);
    const [{ date }] = earliestLines;

    const anActivity = { text: "An activity" };
    const placeholder = (time) => ({ date, time, line: anActivity });

    const firstAt = (time) =>
        earliestLines.find((entry) => entry.time === time) ??
        placeholder(time);

    const everyTimeOfDay = dayOf(...Object.keys(TIME_OF_DAY).map(firstAt));
</script>

{#snippet inMonth(args)}
    <main>
        <month>
            <Day {...args} />
        </month>
    </main>
{/snippet}

<Story name="Default" args={{ day: everyTimeOfDay }} />
