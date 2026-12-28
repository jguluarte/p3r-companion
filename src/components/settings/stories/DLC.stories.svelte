<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { april21 } from "@js/schedule/test/fixtures.js";

    import Header from "@components/Header.svelte";
    import { loadGameWith } from "@components/stories/game.js";

    const { Story } = defineMeta({
        title: "settings/ownedDLC",
        component: Header,
        render: withItsGame,
        beforeEach: loadGameWith({ schedule: april21.activities }),
        args: { showActiveSchedule() {} },
        play: openSettings,
        ...defaultView(),
    });

    const someOwned = { save: { owned_dlc: ["p5r-1"] } };
    const allOwned = { save: { owned_dlc: ["p5r-1"], has_all_dlc: true } };

    function openSettings({ canvas }) {
        canvas.getByRole("button", { name: "Settings" }).click();
    }
</script>

{#snippet withItsGame(args)}
    <Header {...args} game={page.data.game} />
{/snippet}

<Story name="dlc.hasAll = false;" parameters={someOwned} />
<Story name="dlc.hasAll = true;" parameters={allOwned} />
