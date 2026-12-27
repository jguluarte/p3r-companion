<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { FLAG } from "@constants";
    import { defaultView } from "@viewport";
    import { Day } from "@js/schedule/timeline.js";
    import {
        raw,
        dayOf,
        dayOfFirst,
        scheduleLines,
    } from "@js/schedule/test/fixtures.js";

    import DayEntry from "../Day.svelte";

    const { Story } = defineMeta({
        title: "schedule/activity",
        excludeStories: ["onTheirDays"],
        render: onTheirDays,
        ...defaultView(),
    });

    export { onTheirDays };

    const kindKeys = [
        "type", "story", "flags", "arcana", "request", "job", "episode",
        "steps", "personas", "fusions", "answers", "answer_branches",
    ];

    const isPlain = (line) => kindKeys.every((key) => !(key in line));
    const isFlagged = (flag) => (line) => line.flags?.includes(flag);

    const days = (isWanted) => ({ days: [dayOfFirst(isWanted)] });

    const plain = days(isPlain);
    const answers = days((line) => line.answers && !line.arcana);
    const warning = days(isFlagged(FLAG.warning));
    const money = days(isFlagged(FLAG.money));
    const story = days((line) => line.story && !line.arcana);
    const request = days((line) => line.request && !line.flags);
    const missable = days(isFlagged(FLAG.missable));
    const job = days((line) => line.job);
    const linkedEpisode = days((line) => line.episode);

    const date = new Date("2009-04-21");
    const stepsDay = Day.fromYAML({ date, evening: [raw.streetMusician] });
    const steps = { days: [stepsDay] };

    const isPlainAtNight = ({ time, line }) =>
        time === "dark_hour" && isPlain(line);

    const nights = Map.groupBy(
        scheduleLines.filter(isPlainAtNight),
        ({ date }) => date.getTime(),
    );
    const hasSeveral = (lines) => lines.length > 1;
    const firstBusyNight = [...nights.values()].find(hasSeveral);

    const oneCompleted = dayOf(...firstBusyNight);

    const checkOffFirst = (main) => main.querySelector("input").checked = true;
</script>

{#snippet onTheirDays(args)}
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
<Story name="Steps" args={steps} />

<Story name="One line completed" asChild>
    <main {@attach checkOffFirst}>
        <month>
            <DayEntry day={oneCompleted} />
        </month>
    </main>
</Story>
