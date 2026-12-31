<script module>
    import { defineMeta } from "@storybook/sveltekit";

    import { defaultView } from "@viewport";
    import {
        raw,
        createDay,
        findScheduleDay,
        scheduleEntries,
        createScheduleDay,
    } from "@js/schedule/test/fixtures.js";

    import { renderDays } from "./Activity.stories.svelte";
    import { prepareGame } from "@components/stories/game.js";

    const { Story } = defineMeta({
        title: "schedule/activity/bond",
        render: renderDays,
        beforeEach: prepareGame(),
        ...defaultView({ save: { show_all_social: true } }),
    });

    const isBond = ({ arcana, story }) => arcana && !story;

    const findBondDay = (isWanted) =>
        findScheduleDay(
            (rawActivity) => isBond(rawActivity) && isWanted(rawActivity),
        );

    const defaultDay = findBondDay(({ rank, answers }) => !rank && !answers);
    const rankUp = findBondDay(({ rank, answers }) => rank && !answers);

    const createBondDay = (day) => {
        const isBondThatDay = ({ date, rawActivity }) =>
            date.getTime() === day.getTime() && isBond(rawActivity);

        return createScheduleDay(...scheduleEntries.filter(isBondThatDay));
    };

    const april25 = createBondDay(new Date("2009-04-25"));
    const april26 = createBondDay(new Date("2009-04-26"));
    const hierophantDays = [april25, april26];

    const hierophantRank1 = april25.activities.find(({ rank }) => rank === 1);

    const noBonds = { save: { show_all_social: false } };
    const hierophantBond = {
        save: { show_all_social: false, log: [hierophantRank1.id] },
    };

    const answers = findBondDay(({ answers }) => answers);
    const [activity] = answers.activities;
    const [firstAnswer] = activity.answers;

    const firstAnswerGiven = { save: { given_answers: [firstAnswer.id] } };

    const steps = createDay(raw.streetMusician);
</script>

<Story name="Default" args={{ days: [defaultDay] }} />
<Story name="Rank up" args={{ days: [rankUp] }} />
<Story
    name="!game.hasBond('hierophant')"
    args={{ days: hierophantDays }}
    parameters={noBonds}
/>
<Story
    name="game.bond('hierophant') === 1"
    args={{ days: hierophantDays }}
    parameters={hierophantBond}
/>
<Story name="Answers" args={{ days: [answers] }} />
<Story
    name="An answer given"
    args={{ days: [answers] }}
    parameters={firstAnswerGiven}
    beforeEach={prepareGame({ schedule: [activity] })}
/>
<Story name="Steps" args={{ days: [steps] }} />
