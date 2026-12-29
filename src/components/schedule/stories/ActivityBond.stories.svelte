<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import {
        raw,
        createDay,
        findScheduleDay,
    } from "@js/schedule/test/fixtures.js";

    import { renderDays } from "./Activity.stories.svelte";
    import { prepareGame } from "@components/stories/game.js";

    const { Story } = defineMeta({
        title: "schedule/activity/bond",
        render: renderDays,
        ...defaultView(),
    });

    const isBond = ({ arcana, story }) => arcana && !story;

    const findBondDay = (isWanted) =>
        findScheduleDay(
            (rawActivity) => isBond(rawActivity) && isWanted(rawActivity),
        );

    const defaultDay = findBondDay(({ rank, answers }) => !rank && !answers);
    const rankUp = findBondDay(({ rank, answers }) => rank && !answers);

    const answers = findBondDay(({ answers }) => answers);
    const [activity] = answers.activities;
    const [firstAnswer] = activity.answers;

    const firstAnswerGiven = { save: { given_answers: [firstAnswer.id] } };

    const steps = createDay(raw.streetMusician);
</script>

<Story name="Default" args={{ days: [defaultDay] }} />
<Story name="Rank up" args={{ days: [rankUp] }} />
<Story name="Answers" args={{ days: [answers] }} />
<Story
    name="An answer given"
    args={{ days: [answers] }}
    parameters={firstAnswerGiven}
    beforeEach={prepareGame({ schedule: [activity] })}
/>
<Story name="Steps" args={{ days: [steps] }} />
