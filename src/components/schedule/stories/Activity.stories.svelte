<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { Day } from "@js/schedule/timeline.js";
    import { all as allViewports } from "@viewport";
    import { raw } from "@js/schedule/test/fixtures.js";

    import DayEntry from "../Day.svelte";
    import Activity from "../activities/Activity.svelte";

    const { Story } = defineMeta({
        title: "Schedule/Activity",
        component: Activity,
        render: inDay,
        parameters: { viewport: { options: allViewports } },
    });

    const date = new Date("2009-04-21");

    const dayWith = (activity) => Day.fromYAML({ date, evening: [activity] });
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
