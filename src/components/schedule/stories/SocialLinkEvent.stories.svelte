<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { Timeline } from "@js/schedule/timeline.js";
    import * as fixture from "@js/schedule/test/fixtures.js";
    import { SocialLinkEvent } from "@js/schedule/schedule.js";

    import Day from "../Day.svelte";
    import SocialLinkEventEntry from "../SocialLinkEvent.svelte";

    const { Story } = defineMeta({
        title: "Schedule/SocialLinkEvent",
        component: SocialLinkEventEntry,
        render: inDay,
    });

    const argsOf = (yaml) => ({ event: SocialLinkEvent.fromYAML(yaml) });
    const dayWith = (...schedules) => new Timeline(schedules).days[0];
</script>

{#snippet inDay(args)}
    <main>
        <month>
            <Day day={dayWith(args.event)} />
        </month>
    </main>
{/snippet}

<Story name="Forced" args={argsOf(fixture.storyEvent)} />
<Story name="No rank" args={argsOf(fixture.goIntoBookworms)} />
<Story name="With a rank" args={argsOf(fixture.joinTrackTeam)} />
<Story name="With answers" args={argsOf(fixture.kazushi)} />
