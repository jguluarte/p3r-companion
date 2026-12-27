<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { Day } from "@js/schedule/timeline.js";
    import { Game } from "@js/core/game.svelte.js";
    import { SaveFile } from "@js/core/storage.svelte.js";
    import {
        raw,
        firstWithSeveralAnswers,
    } from "@js/schedule/test/fixtures.js";

    import DayEntry from "../Day.svelte";
    import TimeSlot from "../TimeSlot.svelte";
    import Activity from "../activities/Activity.svelte";

    const { Story } = defineMeta({
        title: "schedule/Activity",
        component: Activity,
        render: inDay,
        ...defaultView(),
    });

    const date = new Date("2009-04-21");

    const dayWith = (activity) => Day.fromYAML({ date, evening: [activity] });

    const answers = { activity: firstWithSeveralAnswers };
    const [firstAnswer] = firstWithSeveralAnswers.answers;

    const savedAs = (save) => {
        const saveFile = new SaveFile({ save });
        const page = { data: { game: new Game({ saveFile }) } };

        return { sveltekit_experimental: { state: { page } } };
    };

    const firstAnswerGiven = savedAs({ given_answers: [firstAnswer.id] });
</script>

{#snippet inDay(args)}
    <main>
        <month>
            <DayEntry day={dayWith(args.activity)} />
        </month>
    </main>
{/snippet}

{#snippet inItsTimeOfDay(args)}
    <main>
        <month>
            <day>
                <TimeSlot timeOfDay={args.activity.time}>
                    <Activity {...args} />
                </TimeSlot>
            </day>
        </month>
    </main>
{/snippet}

<Story name="Default" args={{ activity: raw.buyTakoyaki }} />
<Story name="Story" args={{ activity: raw.storyBattle }} />
<Story name="Money" args={{ activity: raw.sellMaterials }} />
<Story name="Warning" args={{ activity: raw.buyWeapons }} />
<Story name="Stat, no rank" args={{ activity: raw.stayAwake }} />
<Story name="Stat, with a rank" args={{ activity: raw.wildDuckBurger }} />

<Story
    name="Social Link, with answers"
    template={inItsTimeOfDay}
    args={answers}
/>

<Story
    name="Social Link, with an answer given"
    template={inItsTimeOfDay}
    args={answers}
    parameters={firstAnswerGiven}
/>
