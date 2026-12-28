<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import {
        raw,
        createDay,
        findScheduleDay,
    } from "@js/schedule/test/fixtures.js";

    import { renderDays } from "./Activity.stories.svelte";
    import { setUpGame } from "@components/stories/game.js";

    const { Story } = defineMeta({
        title: "schedule/activity/bond",
        render: renderDays,
        ...defaultView(),
    });

    const isBond = (rawActivity) => rawActivity.arcana && !rawActivity.story;

    const defaultDay = findScheduleDay(
        (rawActivity) =>
            isBond(rawActivity) && !rawActivity.rank && !rawActivity.answers,
    );
    const rankUp = findScheduleDay(
        (rawActivity) =>
            isBond(rawActivity) && rawActivity.rank && !rawActivity.answers,
    );

    const answers = findScheduleDay(
        (rawActivity) => isBond(rawActivity) && rawActivity.answers,
    );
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
    beforeEach={setUpGame({ schedule: [activity] })}
/>
<Story name="Steps" args={{ days: [steps] }} />
