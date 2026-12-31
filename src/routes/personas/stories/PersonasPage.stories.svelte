<script module>
    import { userEvent } from "storybook/test";
    import personasYaml from "@data/personas.yaml?raw";
    import { defineMeta } from "@storybook/sveltekit";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { Persona } from "@js/persona/persona.js";

    import Layout from "@routes/+layout.svelte";
    import PersonasPage from "../+page.svelte";
    import { prepareGame } from "@components/stories/game.js";
    import { addFilter } from "@components/stories/search-box.js";

    const personas = Persona.everyFromYAML(personasYaml);

    const byLevel = (a, b) => a.level - b.level;
    const isEarly = ({ level }) => level <= 8;
    const isSpoiler = ({ isDLC, prerequisites }) => {
        const { level, ...unlocks } = prerequisites;

        return !isDLC && Object.keys(unlocks).length > 0;
    };

    const earliestPersonas = personas.filter(isEarly);
    const firstSpoiler = personas.toSorted(byLevel).find(isSpoiler);
    const isInGame = (persona) => isEarly(persona) || persona === firstSpoiler;

    export const personasPage = { route: { id: "/personas" } };
    export { earliestPersonas, renderPage, loadGame };

    const loadGame = prepareGame({ personas: personas.filter(isInGame) });
    const dlcPersonas = personas.filter((persona) => persona.isDLC);
    const loadGameWithDLC = prepareGame({
        personas: [...earliestPersonas, ...dlcPersonas],
    });

    const { Story } = defineMeta({
        title: "personas/listView",
        excludeStories: [
            "personasPage",
            "earliestPersonas",
            "renderPage",
            "loadGame",
        ],
        render: renderPage,
        beforeEach: loadGame,
        ...defaultView({ page: personasPage }),
    });

    const atLevel5 = { save: { player_level: 5 } };
    const everyPersonaShown = { save: { show_all_personas: true } };
    const pixieRegistered = { save: { persona: ["Pixie"] } };
    const p5rOwned = { save: { owned_dlc: ["p5r-1"] } };

    async function searchFrost({ canvas }) {
        await userEvent.type(canvas.getByRole("searchbox"), "Frost");
    }

    async function searchArsene({ canvas }) {
        await userEvent.type(canvas.getByRole("searchbox"), "Arsene");
    }

    async function pressPixieCard({ canvas }) {
        await userEvent.click(canvas.getByRole("button", { name: "Pixie" }));
    }

    async function addLearnsDia({ canvas }) {
        await addFilter(canvas, "dia", "Learns Dia");
    }

    async function addWeakToFire({ canvas }) {
        await addFilter(canvas, "fire", "Weak to fire");
    }

    async function addLearnsDiaAndWeakToFire(story) {
        await addLearnsDia(story);
        await addWeakToFire(story);
    }

    async function showHidden({ canvas }) {
        const hidden = canvas.getByRole("button", { name: "7 hidden." });

        await userEvent.click(hidden);
    }

    async function searchPixieWeakToFire(story) {
        await addWeakToFire(story);
        await userEvent.type(story.canvas.getByRole("searchbox"), "Pixie");
    }
</script>

{#snippet renderPage()}
    <Layout data={page.data}>
        <PersonasPage data={page.data} />
    </Layout>
{/snippet}

<Story name="Default" />

<Story name="player.level = 5;" parameters={atLevel5} />

<Story
    name="settings.spoilers.shouldShowAllPersonas = true;"
    parameters={everyPersonaShown}
/>

<Story name="With Pixie registered" parameters={pixieRegistered} />

<Story name="Registering Pixie" play={pressPixieCard} />

<Story name="Searched by name" play={searchFrost} />

<Story
    name="With the p5r-1 DLC owned"
    parameters={p5rOwned}
    beforeEach={loadGameWithDLC}
    play={searchArsene}
/>

<Story name="Learns Dia" play={addLearnsDia} />

<Story name="Weak to fire" play={addWeakToFire} />

<Story name="Learns Dia, Weak to fire" play={addLearnsDiaAndWeakToFire} />

<Story
    name="player.level = 5; Unavailable too"
    parameters={atLevel5}
    play={showHidden}
/>

<Story name="No Persona found" play={searchPixieWeakToFire} />
