<script module>
    import { within, userEvent } from "storybook/test";
    import personasYaml from "@data/personas.yaml?raw";
    import { defineMeta } from "@storybook/sveltekit";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { Persona } from "@js/persona/persona.js";

    import Layout from "@routes/+layout.svelte";
    import PersonasPage from "../+page.svelte";
    import { prepareGame } from "@components/stories/game.js";
    import {
        openFilters,
        closeFilters,
    } from "@components/stories/filters.js";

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

    async function chooseDia(filterList) {
        await userEvent.type(filterList.getByRole("searchbox"), "Dia");
        await userEvent.click(filterList.getByRole("button", { name: "Dia" }));
    }

    async function chooseWeakTo(filterList, element) {
        const weakTo = filterList.getByRole("group", { name: "Weak to" });
        const weakness = { name: `${element}: weak` };

        await userEvent.click(within(weakTo).getByRole("button", weakness));
    }

    async function findDiaLearners(context) {
        const filterList = await openFilters(context);

        await chooseDia(filterList);
        await closeFilters(filterList);
    }

    async function findWeakToFire(context) {
        const filterList = await openFilters(context);

        await chooseWeakTo(filterList, "fire");
        await closeFilters(filterList);
    }

    async function findDiaLearnersWeakToFire(context) {
        const filterList = await openFilters(context);

        await chooseDia(filterList);
        await chooseWeakTo(filterList, "fire");
        await closeFilters(filterList);
    }

    async function findDiaLearnersWeakToWind(context) {
        const filterList = await openFilters(context);

        await chooseDia(filterList);
        await chooseWeakTo(filterList, "wind");
        await closeFilters(filterList);
    }

    async function showHiddenPersonas(context) {
        const filterList = await openFilters(context);
        const hidden = { name: "Show hidden Personas" };

        await userEvent.click(filterList.getByRole("switch", hidden));
        await closeFilters(filterList);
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

<Story name="Filters open" play={openFilters} />

<Story name="Learns Dia" play={findDiaLearners} />

<Story name="Weak to fire" play={findWeakToFire} />

<Story name="Learns Dia, weak to fire" play={findDiaLearnersWeakToFire} />

<Story
    name="player.level = 5; hidden Personas shown"
    parameters={atLevel5}
    play={showHiddenPersonas}
/>

<Story name="No Persona found" play={findDiaLearnersWeakToWind} />
