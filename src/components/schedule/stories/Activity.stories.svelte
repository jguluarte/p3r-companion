<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { FLAG } from "@constants";
    import { defaultView } from "@viewport";
    import {
        scheduleLines,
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

    const kindKeys = [
        "type", "story", "flags", "arcana", "request", "job", "episode",
        "steps", "personas", "fusions", "answers", "answer_branches",
    ];

    const isPlain = (line) => kindKeys.every((key) => !(key in line));
    const isFlagged = (flag) => (line) => line.flags?.includes(flag);

    const findDayArgs = (isWanted) => ({ days: [findScheduleDay(isWanted)] });

    const plain = findDayArgs(isPlain);
    const answers = findDayArgs((line) => line.answers && !line.arcana);
    const warning = findDayArgs(isFlagged(FLAG.warning));
    const money = findDayArgs(isFlagged(FLAG.money));
    const story = findDayArgs((line) => line.story && !line.arcana);
    const request = findDayArgs((line) => line.request && !line.flags);
    const missable = findDayArgs(isFlagged(FLAG.missable));
    const job = findDayArgs((line) => line.job);
    const linkedEpisode = findDayArgs((line) => line.episode);

    const isPlainAtNight = ({ time, line }) =>
        time === "dark_hour" && isPlain(line);

    const nights = Map.groupBy(
        scheduleLines.filter(isPlainAtNight),
        ({ date }) => date.getTime(),
    );
    const hasSeveral = (lines) => lines.length > 1;
    const firstBusyNight = [...nights.values()].find(hasSeveral);

    const oneCompleted = createScheduleDay(...firstBusyNight);

    const checkOffFirst = (main) => main.querySelector("input").checked = true;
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

<Story name="Default" args={plain} />
<Story name="Answers" args={answers} />
<Story name="Warning" args={warning} />
<Story name="Money" args={money} />
<Story name="Story" args={story} />
<Story name="Request" args={request} />
<Story name="Missable" args={missable} />
<Story name="Part-time job" args={job} />
<Story name="Linked Episode" args={linkedEpisode} />

<Story name="One line completed" asChild>
    <main {@attach checkOffFirst}>
        <month>
            <DayEntry day={oneCompleted} />
        </month>
    </main>
</Story>
