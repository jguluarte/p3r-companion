<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { FLAG } from "@constants";
    import { defaultView } from "@viewport";
    import {
        scheduleEntries,
        findScheduleDay,
        createScheduleDay,
    } from "@js/schedule/test/fixtures.js";

    import DayEntry from "../Day.svelte";

    const { Story } = defineMeta({
        title: "schedule/activity",
        excludeStories: ["renderDays"],
        render: renderDays,
        ...defaultView(),
    });

    export { renderDays };

    const keys = ["id", "text", "location", "sub_location"];

    const isDefault = (rawActivity) =>
        Object.keys(rawActivity).every((key) => keys.includes(key));

    const isFlagged = (flag) => ({ flags }) => flags?.includes(flag);

    const defaultDay = findScheduleDay(isDefault);
    const answers = findScheduleDay(
        ({ answers, arcana }) => answers && !arcana,
    );
    const warning = findScheduleDay(isFlagged(FLAG.warning));
    const money = findScheduleDay(isFlagged(FLAG.money));
    const story = findScheduleDay(({ story, arcana }) => story && !arcana);
    const request = findScheduleDay(({ request, flags }) => request && !flags);
    const missable = findScheduleDay(isFlagged(FLAG.missable));
    const job = findScheduleDay(({ job }) => job);
    const linkedEpisode = findScheduleDay(({ episode }) => episode);

    const isDefaultAtNight = ({ time, rawActivity }) =>
        time === "dark_hour" && isDefault(rawActivity);

    const nights = Map.groupBy(
        scheduleEntries.filter(isDefaultAtNight),
        ({ date }) => date.getTime(),
    );
    const hasSeveral = (entries) => entries.length > 1;
    const firstBusyNight = [...nights.values()].find(hasSeveral);

    const oneCompleted = createScheduleDay(...firstBusyNight);

    const completeFirst = (main) => main.querySelector("input").checked = true;
</script>

{#snippet renderDays(args)}
    <main>
        <month>
            {#each args.days as day, i (i)}
                <DayEntry {day} />
            {/each}
        </month>
    </main>
{/snippet}

<Story name="Default" args={{ days: [defaultDay] }} />
<Story name="Answers" args={{ days: [answers] }} />
<Story name="Warning" args={{ days: [warning] }} />
<Story name="Money" args={{ days: [money] }} />
<Story name="Story" args={{ days: [story] }} />
<Story name="Request" args={{ days: [request] }} />
<Story name="Missable" args={{ days: [missable] }} />
<Story name="Part-time job" args={{ days: [job] }} />
<Story name="Linked Episode" args={{ days: [linkedEpisode] }} />

<Story name="One activity completed" asChild>
    <main {@attach completeFirst}>
        <month>
            <DayEntry day={oneCompleted} />
        </month>
    </main>
</Story>
