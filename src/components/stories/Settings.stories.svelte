<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { fool } from "@js/arcana/test/fixtures.js";
    import { SaveFile } from "@js/core/storage.svelte.js";
    import { april21, foolRank1 } from "@js/schedule/test/fixtures.js";

    import Header from "../Header.svelte";

    function loadGame({ parameters }) {
        const { data } = parameters.sveltekit_experimental.state.page;
        const saveFile = new SaveFile({ save: parameters.save });

        data.game = new Game({
            arcana: parameters.arcana,
            bondRankUps: parameters.bondRankUps,
            schedule: april21.activities,
            saveFile,
        });
    }

    const { Story } = defineMeta({
        title: "settings",
        component: Header,
        render: withItsGame,
        beforeEach: loadGame,
        args: { showActiveSchedule() {} },
        play: openSettings,
        ...defaultView(),
    });

    const showingCompleted = { save: { show_completed: true } };
    const showingDLCPersonas = { save: { show_dlc_personas: true } };
    const showingAll = { save: { show_all: true } };

    const foolFormed = {
        arcana: [fool],
        bondRankUps: [foolRank1],
        save: { log: [foolRank1.id] },
    };

    const lastNight = new Date(2026, 11, 22, 23, 40).toISOString();
    const savedLastNight = { save: { last_modified: lastNight } };

    function openSettings({ canvas }) {
        canvas.getByRole("button", { name: "Settings" }).click();
    }
</script>

{#snippet withItsGame(args)}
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
