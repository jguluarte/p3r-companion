<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { Activity } from "@js/schedule/schedule.js";
    import { Timeline } from "@js/schedule/timeline.js";
    import * as fixture from "@js/schedule/test/fixtures.js";

    import Day from "../Day.svelte";
    import ActivityEntry from "../Activity.svelte";

    const { Story } = defineMeta({
        title: "Schedule/SocialLinkEvent",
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

<Story name="Forced" args={argsOf(fixture.storyEvent)} />
<Story name="No rank" args={argsOf(fixture.goIntoBookworms)} />
<Story name="With a rank" args={argsOf(fixture.joinTrackTeam)} />
<Story name="With answers" args={argsOf(fixture.kazushi)} />
