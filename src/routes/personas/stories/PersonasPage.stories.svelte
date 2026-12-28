<script module>
    import { expect, userEvent } from "storybook/test";
    import personasYaml from "@data/personas.yaml?raw";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { Persona } from "@js/persona/persona.js";
    import { timeline } from "@js/schedule/test/fixtures.js";

    import Layout from "@routes/+layout.svelte";
    import PersonasPage from "../+page.svelte";
    import { setUpGame } from "@components/stories/game.js";
    import { listOnThisScreen } from "@components/personas/stories/persona-list.js";
    import {
        nameLength,
        wordLength,
        findLongest,
    } from "@components/stories/longest-text.js";

    const everyPersona = Persona.everyFromYAML(personasYaml);

    const byLevel = (a, b) => a.level - b.level;
    const isEarly = ({ level }) => level <= 8;
    const isSpoiler = ({ isDLC, prerequisites }) =>
        !isDLC && Object.keys(prerequisites).length > 0;

    const earliestPersonas = everyPersona.filter(isEarly);
    const firstSpoiler = everyPersona.toSorted(byLevel).find(isSpoiler);
    const personas = everyPersona.filter(
        (persona) => isEarly(persona) || persona === firstSpoiler,
    );

    const isDLC = (persona) => persona.isDLC;
    const arcanaLength = ({ arcana }) => arcana.length;

    export const personasPage = { route: { id: "/personas" } };
    export { earliestPersonas, onItsPage, loadGame };

    const loadGame = setUpGame({ personas, schedule: timeline.activities });

    async function listPassesItsLayoutChecks({ canvasElement }) {
        await document.fonts.ready;

        const { game } = page.data;
        const list = listOnThisScreen(canvasElement, game.personas);

        await expect(list.entries).toHaveLength(game.personas.length);
        await expect(list.failures).toEqual([]);
    }

    const { Story } = defineMeta({
        title: "personas/listView",
        excludeStories: [
            "personasPage",
            "earliestPersonas",
            "onItsPage",
            "loadGame",
        ],
        render: onItsPage,
        beforeEach: loadGame,
        ...defaultView({
            sveltekit_experimental: { state: { page: personasPage } },
        }),
    });

    const everyPersonaShown = { save: { show_all_personas: true } };
    const everyDLCPersonaShown = {
        save: { show_all_personas: true, show_dlc_personas: true },
    };
    const longestNamesAndArcana = [
        findLongest(everyPersona, { by: nameLength }),
        findLongest(everyPersona, { by: wordLength }),
        findLongest(everyPersona, { by: arcanaLength }),
    ];
    const longestDLCName = [
        findLongest(everyPersona.filter(isDLC), { by: nameLength }),
    ];
    const pixieRegistered = { save: { persona: ["Pixie"] } };

    async function searchFrost({ canvas }) {
        await userEvent.type(canvas.getByRole("searchbox"), "Frost");
    }
</script>

{#snippet onItsPage()}
    <Layout data={page.data}>
        <PersonasPage data={page.data} />
    </Layout>
{/snippet}

<Story
    name="Default"
    tags={["testedOnExtraScreens"]}
    play={listPassesItsLayoutChecks}
/>

<Story
    name="The longest names and Arcana"
    tags={["!dev", "testedOnExtraScreens"]}
    parameters={everyPersonaShown}
    beforeEach={setUpGame({
        personas: longestNamesAndArcana,
        schedule: timeline.activities,
    })}
    play={listPassesItsLayoutChecks}
/>

<Story
    name="The longest DLC name"
    tags={["!dev"]}
    parameters={everyDLCPersonaShown}
    beforeEach={setUpGame({
        personas: longestDLCName,
        schedule: timeline.activities,
    })}
    play={listPassesItsLayoutChecks}
/>

<Story
    name="settings.spoilers.shouldShowAllPersonas = true;"
    parameters={everyPersonaShown}
/>

<Story name="With Pixie registered" parameters={pixieRegistered} />

<Story name="Searched by name" play={searchFrost} />
