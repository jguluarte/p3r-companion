<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { Activity } from "@js/schedule/schedule.js";
    import * as fixture from "@js/schedule/test/fixtures.js";

    import ActivityEntry from "../Activity.svelte";

    const { Story } = defineMeta({
        title: "Schedule/Activity",
        component: ActivityEntry,
        render: onItsOwn,
    });

    const argsOf = (yaml) => ({ activity: Activity.fromYAML(yaml) });
</script>

{#snippet onItsOwn(args)}
    <main>
        <month>
            <day>
                <ActivityEntry {...args} />
            </day>
        </month>
    </main>
{/snippet}

<Story name="Plain" args={argsOf(fixture.buyTakoyaki)} />
<Story name="Forced" args={argsOf(fixture.storyBattle)} />
<Story name="Money" args={argsOf(fixture.sellMaterials)} />
<Story name="Warning" args={argsOf(fixture.buyWeapons)} />
<Story name="Stat, no rank" args={argsOf(fixture.stayAwake)} />
<Story name="Stat, with a rank" args={argsOf(fixture.wildDuckBurger)} />

<Story name="Social Link, forced" args={argsOf(fixture.storyEvent)} />
<Story name="Social Link, no rank" args={argsOf(fixture.goIntoBookworms)} />
<Story name="Social Link, with a rank" args={argsOf(fixture.joinTrackTeam)} />
<Story name="Social Link, with answers" args={argsOf(fixture.kazushi)} />
