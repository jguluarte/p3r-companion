<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { SaveFile } from "@js/core/storage.svelte.js";
    import {
        raw,
        createDay,
        findScheduleDay,
    } from "@js/schedule/test/fixtures.js";

    import { renderDays } from "./Activity.stories.svelte";

    const { Story } = defineMeta({
        title: "schedule/activity/bond",
        render: renderDays,
        ...defaultView(),
    });

    const isBond = (line) => line.arcana && !line.story;

    const defaultDay = findScheduleDay(
        (line) => isBond(line) && !line.rank && !line.answers,
    );
    const rankUp = findScheduleDay(
        (line) => isBond(line) && line.rank && !line.answers,
    );

    const answers = findScheduleDay((line) => isBond(line) && line.answers);
    const [activity] = answers.activities;
    const [firstAnswer] = activity.answers;

    function loadGame({ parameters }) {
        const { data } = parameters.sveltekit_experimental.state.page;
        const saveFile = new SaveFile({ save: parameters.save });
        const schedule = answers.activities;

        data.game = new Game({ saveFile, schedule });
    }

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
    beforeEach={loadGame}
/>
<Story name="Steps" args={{ days: [steps] }} />
