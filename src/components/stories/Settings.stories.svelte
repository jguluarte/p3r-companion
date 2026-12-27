<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { fool } from "@js/arcana/test/fixtures.js";
    import { SaveFile } from "@js/core/storage.svelte.js";
    import { april21, foolRank1 } from "@js/schedule/test/fixtures.js";

    import Header from "../Header.svelte";

    const { Story } = defineMeta({
        title: "settings",
        component: Header,
        args: { showActiveSchedule() {} },
        play: openSettings,
        ...defaultView(),
    });

    const freshGame = new Game({
        schedule: april21.activities,
        saveFile: new SaveFile(),
    });

    const save = { owned_dlc: ["p5r-1"] };
    const saveFile = new SaveFile({ save });
    const game = new Game({ schedule: april21.activities, saveFile });

    const showingCompleted = new Game({
        schedule: april21.activities,
        saveFile: new SaveFile({ save: { show_completed: true } }),
    });

    const showingDLCPersonas = new Game({
        schedule: april21.activities,
        saveFile: new SaveFile({ save: { show_dlc_personas: true } }),
    });

    const showingAll = new Game({
        schedule: april21.activities,
        saveFile: new SaveFile({ save: { show_all: true } }),
    });

    const foolFormed = new Game({
        arcana: [fool],
        bondRankUps: [foolRank1],
        schedule: april21.activities,
        saveFile: new SaveFile({ save: { log: [foolRank1.id] } }),
    });

    const lastNight = new Date(2026, 11, 22, 23, 40).toISOString();
    const savedLastNight = new Game({
        schedule: april21.activities,
        saveFile: new SaveFile({ save: { last_modified: lastNight } }),
    });

    function openSettings({ canvas }) {
        canvas.getByRole("button", { name: "Settings" }).click();
    }
</script>

<Story name="Default" args={{ game: freshGame }} />

<Story name="Owned DLC packs" args={{ game }} />

<Story
    name="settings.shouldShowCompleted = true;"
    args={{ game: showingCompleted }}
/>

<Story name="Last saved" args={{ game: savedLastNight }} />

<Story
    name="settings.shouldShowDLCPersonas = true;"
    args={{ game: showingDLCPersonas }}
/>

<Story
    name="settings.spoilers.shouldShowAll = true;"
    args={{ game: showingAll }}
/>

<Story name="Social Bond formed" args={{ game: foolFormed }} />
