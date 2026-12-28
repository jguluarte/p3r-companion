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

    const kindKeys = [
        "type", "story", "flags", "arcana", "request", "job", "episode",
        "steps", "personas", "fusions", "answers", "answer_branches",
    ];

    const isPlain = (line) => kindKeys.every((key) => !(key in line));
    const isFlagged = (flag) => (line) => line.flags?.includes(flag);

    const plain = findScheduleDay(isPlain);
    const answers = findScheduleDay((line) => line.answers && !line.arcana);
    const warning = findScheduleDay(isFlagged(FLAG.warning));
    const money = findScheduleDay(isFlagged(FLAG.money));
    const story = findScheduleDay((line) => line.story && !line.arcana);
    const request = findScheduleDay((line) => line.request && !line.flags);
    const missable = findScheduleDay(isFlagged(FLAG.missable));
    const job = findScheduleDay((line) => line.job);
    const linkedEpisode = findScheduleDay((line) => line.episode);

    const isPlainAtNight = ({ time, line }) =>
        time === "dark_hour" && isPlain(line);

    const nights = Map.groupBy(
        scheduleEntries.filter(isPlainAtNight),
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

<Story name="Default" args={{ days: [plain] }} />
<Story name="Answers" args={{ days: [answers] }} />
<Story name="Warning" args={{ days: [warning] }} />
<Story name="Money" args={{ days: [money] }} />
<Story name="Story" args={{ days: [story] }} />
<Story name="Request" args={{ days: [request] }} />
<Story name="Missable" args={{ days: [missable] }} />
<Story name="Part-time job" args={{ days: [job] }} />
<Story name="Linked Episode" args={{ days: [linkedEpisode] }} />

<Story name="One line completed" asChild>
    <main {@attach checkOffFirst}>
        <month>
            <DayEntry day={oneCompleted} />
        </month>
    </main>
</Story>
