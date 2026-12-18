<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { SocialLinkEvent } from "@js/schedule/schedule.js";
    import * as fixture from "@js/schedule/test/fixtures.js";

    import SocialLinkEventEntry from "../SocialLinkEvent.svelte";

    const { Story } = defineMeta({
        title: "Schedule/SocialLinkEvent",
        component: SocialLinkEventEntry,
        render: inDay,
    });

    const event = (yaml) => ({ event: SocialLinkEvent.fromYAML(yaml) });
</script>

{#snippet inDay(args)}
    <main>
        <month>
            <day>
                <entries>
                    <SocialLinkEventEntry {...args} />
                </entries>
            </day>
        </month>
    </main>
{/snippet}

<Story name="Forced" args={event(fixture.storyEvent)} />
<Story name="No rank" args={event(fixture.goIntoBookworms)} />
<Story name="With a rank" args={event(fixture.joinTrackTeam)} />
<Story name="With answers" args={event(fixture.kazushi)} />
