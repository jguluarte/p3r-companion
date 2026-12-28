<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { raw, dayWith, dayOfFirst } from "@js/schedule/test/fixtures.js";

    import { onTheirDays } from "./Activity.stories.svelte";
    import { loadGameWith } from "@components/stories/game.js";

    const { Story } = defineMeta({
        title: "schedule/activity/bond",
        render: onTheirDays,
        ...defaultView(),
    });

    const isBond = (line) => line.arcana && !line.story;

    const days = (isWanted) => ({ days: [dayOfFirst(isWanted)] });

    const plain = days(
        (line) => isBond(line) && !line.rank && !line.answers,
    );
    const rankUp = days((line) => isBond(line) && line.rank && !line.answers);

    const answers = days((line) => isBond(line) && line.answers);
    const [withAnswers] = answers.days[0].activities;
    const [firstAnswer] = withAnswers.answers;

    const firstAnswerGiven = { save: { given_answers: [firstAnswer.id] } };

    const steps = { days: [dayWith(raw.streetMusician)] };
</script>

<Story name="Default" args={plain} />
<Story name="Rank up" args={rankUp} />
<Story name="Answers" args={answers} />
<Story
    name="An answer given"
    args={answers}
    parameters={firstAnswerGiven}
    beforeEach={loadGameWith({ schedule: [withAnswers] })}
/>
<Story name="Steps" args={steps} />
