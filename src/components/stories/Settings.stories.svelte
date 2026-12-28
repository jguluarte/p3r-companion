<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { fool } from "@js/arcana/test/fixtures.js";
    import { april21, foolRank1 } from "@js/schedule/test/fixtures.js";

    import Header from "../Header.svelte";
    import { setUpGame } from "./game.js";

    export { headerWithGame, openSettings };

    const { Story } = defineMeta({
        title: "settings",
        excludeStories: ["headerWithGame", "openSettings"],
        component: Header,
        render: headerWithGame,
        beforeEach: setUpGame({
            arcana: [fool],
            bondRankUps: [foolRank1],
            schedule: april21.activities,
        }),
        args: { showActiveSchedule() {} },
        play: openSettings,
        ...defaultView(),
    });

    const showingCompleted = { save: { show_completed: true } };
    const showingDLCPersonas = { save: { show_dlc_personas: true } };
    const showingAll = { save: { show_all: true } };

    const foolFormed = { save: { log: [foolRank1.id] } };

    const lastNight = new Date(2026, 11, 22, 23, 40).toISOString();
    const savedLastNight = { save: { last_modified: lastNight } };

    function openSettings({ canvas }) {
        canvas.getByRole("button", { name: "Settings" }).click();
    }
</script>

{#snippet headerWithGame(args)}
    <Header {...args} game={page.data.game} />
{/snippet}

<Story name="Default" />

<Story
    name="settings.shouldShowCompleted = true;"
    parameters={showingCompleted}
/>

<Story name="Last saved" parameters={savedLastNight} />

<Story
    name="settings.spoilers.shouldShowDLCPersonas = true;"
    parameters={showingDLCPersonas}
/>

<Story
    name="settings.spoilers.shouldShowAll = true;"
    parameters={showingAll}
/>

<Story name="Social Bond formed" parameters={foolFormed} />
