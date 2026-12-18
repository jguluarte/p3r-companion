<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { Timeline } from "@js/schedule/timeline.js";
    import { Activity, SocialLinkEvent } from "@js/schedule/schedule.js";
    import * as fixture from "@js/schedule/test/fixtures.js";

    import Month from "../schedule/Month.svelte";

    const { Story } = defineMeta({ title: "Schedule lines" });

    const activities = [
        fixture.buyTakoyaki,
        fixture.storyBattle,
        fixture.stayAwake,
        fixture.sellMaterials,
        fixture.buyWeapons,
    ].map(Activity.fromYAML);

    const reachFloor = Activity.fromYAML(fixture.reachFloor);
    const reachLevel = Activity.fromYAML(fixture.reachLevel);
    const wildDuckBurger = Activity.fromYAML(fixture.wildDuckBurger);
    const joinTrackTeam = SocialLinkEvent.fromYAML(fixture.joinTrackTeam);

    const monthOf = (...schedules) => new Timeline(schedules).months[0];

    const checkOffFirst = (main) => main.querySelector("input").checked = true;
</script>

<Story name="Edges" asChild>
    <main>
        <Month month={monthOf(...activities, joinTrackTeam)} />
    </main>
</Story>

<Story name="Checked off" asChild>
    <main {@attach checkOffFirst}>
        <Month month={monthOf(reachFloor, reachLevel)} />
    </main>
</Story>

<Story name="Rank up" asChild>
    <main>
        <Month month={monthOf(wildDuckBurger, joinTrackTeam)} />
    </main>
</Story>
