<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { april21 } from "@js/schedule/test/fixtures.js";

    import Header from "@components/Header.svelte";
    import { prepareGame } from "@components/stories/game.js";
    import {
        openSettings,
        renderHeader,
    } from "@components/stories/Settings.stories.svelte";

    const { Story } = defineMeta({
        title: "settings/ownedDLC",
        component: Header,
        render: renderHeader,
        beforeEach: prepareGame({ schedule: april21.activities }),
        args: { showActiveSchedule() {} },
        play: openSettings,
        ...defaultView(),
    });

    const someOwned = { save: { owned_dlc: ["p5r-1"] } };
    const allOwned = { save: { owned_dlc: ["p5r-1"], has_all_dlc: true } };
</script>

<Story name="dlc.hasAll = false;" parameters={someOwned} />
<Story name="dlc.hasAll = true;" parameters={allOwned} />
