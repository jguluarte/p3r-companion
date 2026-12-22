<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { Activity } from "@js/schedule/activity.js";
    import { Timeline } from "@js/schedule/timeline.js";
    import * as fixture from "@js/schedule/test/fixtures.js";

    import Day from "../Day.svelte";
    import ActivityEntry from "../Activity.svelte";

    const { Story } = defineMeta({
        title: "Schedule/Activity",
        component: ActivityEntry,
        render: inDay,
    });

    const argsOf = (yaml) => ({ activity: Activity.fromYAML(yaml) });
    const dayWith = (...schedules) => new Timeline(schedules).days[0];
</script>

{#snippet inDay(args)}
    <main>
        <month>
            <Day day={dayWith(args.activity)} />
        </month>
    </main>
{/snippet}

<Story name="Plain" args={argsOf(fixture.buyTakoyaki)} />
<Story name="Forced" args={argsOf(fixture.storyBattle)} />
<Story name="Money" args={argsOf(fixture.sellMaterials)} />
<Story name="Warning" args={argsOf(fixture.buyWeapons)} />
<Story name="Stat, no rank" args={argsOf(fixture.stayAwake)} />
<Story name="Stat, with a rank" args={argsOf(fixture.wildDuckBurger)} />
