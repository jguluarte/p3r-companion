<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { april21 } from "@js/schedule/test/fixtures.js";

    import Header from "../Header.svelte";

    const { Story } = defineMeta({
        title: "Settings",
        component: Header,
        args: { showActiveSchedule() {} },
        play: openSettings,
        ...defaultView(),
    });

    const save = { owned_dlc: ["p5r-1"] };
    const game = new Game({ save, schedule: april21.activities });

    const showingCompleted = new Game({
        save: { show_completed: true },
        schedule: april21.activities,
    });

    const lastNight = new Date(2026, 11, 22, 23, 40).toISOString();
    const savedLastNight = new Game({ save: { last_modified: lastNight } });

    function openSettings({ canvas }) {
        canvas.getByRole("button", { name: "Settings" }).click();
    }
</script>

<Story name="Owned DLC packs" args={{ game }} />
<Story name="Completed activities shown" args={{ game: showingCompleted }} />
<Story name="Last saved" args={{ game: savedLastNight }} />
