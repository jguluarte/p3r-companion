<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";

    import Header from "../Header.svelte";

    const { Story } = defineMeta({
        title: "Settings",
        component: Header,
        args: { showActiveSchedule() {} },
        play: openSettings,
        ...defaultView(),
    });

    const game = new Game({ save: { owned_dlc: ["p5r-1"] } });

    const lastNight = new Date(2026, 11, 22, 23, 40).toISOString();
    const savedLastNight = new Game({ save: { last_modified: lastNight } });

    function openSettings({ canvas }) {
        canvas.getByRole("button", { name: "Settings" }).click();
    }
</script>

<Story name="Owned DLC packs" args={{ game }} />
<Story name="Last saved" args={{ game: savedLastNight }} />
