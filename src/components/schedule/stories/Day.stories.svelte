<script module>
    import { defineMeta } from "@storybook/sveltekit";

    import { TIME_OF_DAY } from "@constants";
    import { defaultView } from "@viewport";
    import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";
    import {
        scheduleEntries,
        createScheduleDay,
        timeline,
    } from "@js/schedule/test/fixtures.js";

    import Day from "../Day.svelte";
    import { prepareGame } from "@components/stories/game.js";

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

    const firstTartarusNight = timeline.days.find((day) => day.isTartarusNight);
    const chariotRegistered = { save: { persona: ["Ara Mitama"] } };
    const arcanaChart = await loadArcanaChartFromYAML();
</script>

{#snippet renderDay(args)}
    <main>
        <month>
            <Day {...args} />
        </month>
    </main>
{/snippet}

<Story name="Default" args={{ day: everyTimeOfDay }} />

<Story
    name="day.isTartarusNight"
    args={{ day: firstTartarusNight }}
    parameters={chariotRegistered}
    beforeEach={prepareGame({ arcanaChart })}
/>
