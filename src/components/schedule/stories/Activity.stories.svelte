<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { Activity } from "@js/schedule/schedule.js";
    import * as fixture from "@js/schedule/test/fixtures.js";

    import ActivityEntry from "../Activity.svelte";

    const { Story } = defineMeta({
        title: "Schedule/Activity",
        component: ActivityEntry,
        render: inDay,
    });

    const activity = (yaml) => ({ activity: Activity.fromYAML(yaml) });
</script>

{#snippet inDay(args)}
    <main>
        <month>
            <day>
                <entries>
                    <ActivityEntry {...args} />
                </entries>
            </day>
        </month>
    </main>
{/snippet}

<Story name="Plain" args={activity(fixture.buyTakoyaki)} />
<Story name="Forced" args={activity(fixture.storyBattle)} />
<Story name="Money" args={activity(fixture.sellMaterials)} />
<Story name="Warning" args={activity(fixture.buyWeapons)} />
<Story name="Stat, no rank" args={activity(fixture.stayAwake)} />
<Story name="Stat, with a rank" args={activity(fixture.wildDuckBurger)} />
