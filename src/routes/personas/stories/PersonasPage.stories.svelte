<script module>
    import { userEvent, within } from "storybook/test";
    import personasYaml from "@data/personas.yaml?raw";
    import { defineMeta } from "@storybook/sveltekit";

    import { page } from "$app/state";

    import { ELEMENT, AFFINITY } from "@constants";
    import { defaultView } from "@viewport";
    import { Persona } from "@js/persona/persona.js";

    import Layout from "@routes/+layout.svelte";
    import PersonasPage from "../+page.svelte";
    import { prepareGame } from "@components/stories/game.js";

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

    async function closeFilter({ canvasElement }, head) {
        await userEvent.click(head);
        await userEvent.click(canvasElement);
    }

    async function chooseLearned(story, skill) {
        const { canvas } = story;
        const learns = canvas.getByRole("button", { name: "Learns" });
        await userEvent.click(learns);

        const filter = within(canvas.getByRole("group", { name: "Learns" }));
        await userEvent.type(filter.getByRole("searchbox"), skill);
        await userEvent.click(filter.getByRole("checkbox", { name: skill }));

        await closeFilter(story, learns);
    }

    async function chooseAffinity(story, element, affinity) {
        const { canvas } = story;
        const name = `${element}: ${affinity}`;
        const head = canvas.getByRole("button", { name: element });

        await userEvent.click(head);
        await userEvent.click(canvas.getByRole("checkbox", { name }));
        await closeFilter(story, head);
    }

    const showDiaLearners = (story) => chooseLearned(story, "Dia");
    const showWeakToFire = (story) =>
        chooseAffinity(story, ELEMENT.fire, AFFINITY.weak);
    const showWeakToWind = (story) =>
        chooseAffinity(story, ELEMENT.wind, AFFINITY.weak);

    async function showDiaLearnersWeakToFire(story) {
        await showDiaLearners(story);
        await showWeakToFire(story);
    }

    async function showDiaLearnersWeakToWind(story) {
        await showDiaLearners(story);
        await showWeakToWind(story);
    }

    async function showHidden({ canvas }) {
        const name = "Show 7 hidden Personas.";

        await userEvent.click(canvas.getByRole("button", { name }));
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

<Story name="Learns Dia" play={showDiaLearners} />

<Story name="Weak to fire" play={showWeakToFire} />

<Story name="Learns Dia and weak to fire" play={showDiaLearnersWeakToFire} />

<Story
    name="player.level = 5; with hidden Personas shown"
    parameters={atLevel5}
    play={showHidden}
/>

<Story name="No Persona found" play={showDiaLearnersWeakToWind} />
