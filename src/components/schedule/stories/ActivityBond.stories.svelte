<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { Day } from "@js/schedule/timeline.js";
    import { SaveFile } from "@js/core/storage.svelte.js";
    import { raw, dayOfFirst } from "@js/schedule/test/fixtures.js";

    import { onTheirDays } from "./Activity.stories.svelte";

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

    const savedAs = (save) => {
        const saveFile = new SaveFile({ save });
        const schedule = answers.days[0].activities;
        const page = { data: { game: new Game({ saveFile, schedule }) } };

        return { sveltekit_experimental: { state: { page } } };
    };

    const firstAnswerGiven = savedAs({ given_answers: [firstAnswer.id] });

    const date = new Date("2009-04-21");
    const stepsDay = Day.fromYAML({ date, evening: [raw.streetMusician] });
    const steps = { days: [stepsDay] };
</script>

<Story name="Default" args={plain} />
<Story name="Rank up" args={rankUp} />
<Story name="Answers" args={answers} />
<Story name="An answer given" args={answers} parameters={firstAnswerGiven} />
<Story name="Steps" args={steps} />
