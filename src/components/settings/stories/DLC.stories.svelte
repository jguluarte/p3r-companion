<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { SaveFile } from "@js/core/storage.svelte.js";
    import { april21 } from "@js/schedule/test/fixtures.js";

    import Header from "@components/Header.svelte";

    function loadGame({ parameters }) {
        const { data } = parameters.sveltekit_experimental.state.page;
        const saveFile = new SaveFile({ save: parameters.save });

        data.game = new Game({ schedule: april21.activities, saveFile });
    }

    const { Story } = defineMeta({
        title: "settings/ownedDLC",
        component: Header,
        render: withItsGame,
        beforeEach: loadGame,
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
