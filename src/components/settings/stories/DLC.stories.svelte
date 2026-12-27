<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { SaveFile } from "@js/core/storage.svelte.js";
    import { april21 } from "@js/schedule/test/fixtures.js";

    import Header from "@components/Header.svelte";

    const { Story } = defineMeta({
        title: "settings/ownedDLC",
        component: Header,
        args: { showActiveSchedule() {} },
        play: openSettings,
        ...defaultView(),
    });

    const someOwned = new Game({
        schedule: april21.activities,
        saveFile: new SaveFile({ save: { owned_dlc: ["p5r-1"] } }),
    });

    const allOwned = new Game({
        schedule: april21.activities,
        saveFile: new SaveFile({
            save: { owned_dlc: ["p5r-1"], has_all_dlc: true },
        }),
    });

    function openSettings({ canvas }) {
        canvas.getByRole("button", { name: "Settings" }).click();
    }
</script>

<Story name="dlc.hasAll = false;" args={{ game: someOwned }} />
<Story name="dlc.hasAll = true;" args={{ game: allOwned }} />
