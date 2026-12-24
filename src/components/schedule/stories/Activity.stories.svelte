<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { Game } from "@js/core/game.svelte.js";
    import { Day, Timeline } from "@js/schedule/timeline.js";
    import { magician } from "@js/social_bond/test/fixtures.js";
    import { raw, streetMusician } from "@js/schedule/test/fixtures.js";

    import DayEntry from "../Day.svelte";
    import Activity from "../activities/Activity.svelte";

    const { Story } = defineMeta({
        title: "Schedule/Activity",
        component: Activity,
        render: inDay,
    });

    const date = new Date("2009-04-21");

    const dayWith = (activity) => Day.fromYAML({ date, evening: [activity] });

    const completed = (...activities) => {
        const log = activities.map(({ id }) => id);
        const timeline = new Timeline([]);
        const game = new Game([], { log }, null, null, timeline, [magician]);
        const page = { data: { game } };

        return { sveltekit_experimental: { state: { page } } };
    };
</script>

{#snippet inDay(args)}
    <main>
        <month>
            <DayEntry day={dayWith(args.activity)} />
        </month>
    </main>
{/snippet}

<Story name="Plain" args={{ activity: raw.buyTakoyaki }} />
<Story name="Story" args={{ activity: raw.storyBattle }} />
<Story name="Money" args={{ activity: raw.sellMaterials }} />
<Story name="Warning" args={{ activity: raw.buyWeapons }} />
<Story name="Stat, no rank" args={{ activity: raw.stayAwake }} />
<Story name="Stat, with a rank" args={{ activity: raw.wildDuckBurger }} />
<Story name="Social Link, with answers" args={{ activity: raw.kazushi }} />
<Story name="Social Link, before rank 1" args={{ activity: raw.kenji }} />

<Story
    name="Social Link, rank 1 completed"
    args={{ activity: raw.kenji }}
    parameters={completed(streetMusician)}
/>
