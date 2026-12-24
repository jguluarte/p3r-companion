<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { screens } from "@screens";
    import { Game } from "@js/core/game.svelte.js";

    import Header from "../Header.svelte";

    const { Story } = defineMeta({
        title: "Settings",
        component: Header,
        args: { showActiveSchedule() {} },
        play: openSettings,
        parameters: { viewport: { options: screens } },
    });

    const game = new Game([], { owned_dlc: ["p5r-1"] });

    function openSettings({ canvas }) {
        canvas.getByRole("button", { name: "Settings" }).click();
    }
</script>

<Story name="Owned DLC packs" args={{ game }} />
