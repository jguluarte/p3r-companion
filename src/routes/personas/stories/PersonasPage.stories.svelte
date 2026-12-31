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
        searchByName,
        openFiltersAfterScrolling,
    } from "@components/stories/filters.js";
    import { viewportFor } from "@components/stories/test-case.js";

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
    const everyDLCPersonaShown = { save: { show_dlc_personas: true } };
    const pixieRegistered = { save: { persona: ["Pixie"] } };
    const p5rOwned = { save: { owned_dlc: ["p5r-1"] } };

    const searchFrost = (context) => searchByName(context, "Frost");
    const searchArsene = (context) => searchByName(context, "Arsene");

    async function pressPixieCard({ canvas }) {
        await userEvent.click(canvas.getByRole("button", { name: "Pixie" }));
    }

    async function chooseDia(filterList) {
        const learns = within(
            filterList.getByRole("group", { name: "Learns" }),
        );

        await userEvent.type(learns.getByRole("searchbox"), "Dia");
        await userEvent.click(learns.getByRole("button", { name: "Dia" }));
    }

    async function pressAffinities(filterList, ...affinities) {
        const picker = filterList.getByRole("group", { name: "Affinities" });

        for (const name of affinities) {
            await userEvent.click(within(picker).getByRole("button", { name }));
        }
    }

    async function pressElements(filterList, range, ...elements) {
        const held = filterList.getByRole("group", { name: range });

        for (const name of elements) {
            await userEvent.click(within(held).getByRole("button", { name }));
        }
    }

    async function chooseWeakTo(filterList, element) {
        await pressAffinities(filterList, "weak");
        await pressElements(filterList, "weak", element);
    }

    async function holdResistOrBetter(context) {
        const filterList = await openFilters(context);

        await pressAffinities(filterList, "resist", "drain");
    }

    async function chooseThreeRanges(context) {
        const filterList = await openFilters(context);

        await pressAffinities(filterList, "weak");
        await pressElements(filterList, "weak", "dark");

        await pressAffinities(filterList, "normal", "drain");
        await pressElements(filterList, "normal or better", "fire", "ice");

        await pressAffinities(filterList, "resist", "drain");
        await pressElements(filterList, "resist or better", "elec");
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

    async function switchHiddenPersonasOn(context) {
        const filterList = await openFilters(context);
        const hidden = { name: "Show hidden Personas" };

        await userEvent.click(filterList.getByRole("switch", hidden));
        await closeFilters(filterList);
    }

    async function pressHiddenPersonas({ canvas }) {
        const hidden = { name: "Show 7 hidden Personas." };

        await userEvent.click(canvas.getByRole("button", hidden));
    }

    async function pressLevelHeadTwice({ canvas }) {
        const level = canvas.getByRole("button", { name: "Lvl" });

        await userEvent.click(level);
        await userEvent.click(level);
    }

    async function chooseLevelInPanel(context) {
        const filterList = await openFilters(context);

        await userEvent.click(
            filterList.getByRole("button", { name: "level" }),
        );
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

<Story
    name="computer; form above the list"
    globals={viewportFor("computer")}
/>

<Story
    name="computer; scrolled past the form, panel open"
    globals={viewportFor("computer")}
    parameters={everyDLCPersonaShown}
    beforeEach={loadGameWithDLC}
    play={openFiltersAfterScrolling}
/>

<Story
    name="iPad; panel open"
    globals={viewportFor("ipad11p")}
    play={openFilters}
/>

<Story
    name="iPhone; panel open"
    globals={viewportFor("iphone14pro")}
    play={openFilters}
/>

<Story
    name="iPad; sorted from the Lvl head, highest first"
    globals={viewportFor("ipad11p")}
    play={pressLevelHeadTwice}
/>

<Story
    name="iPhone; sorted by level from the panel"
    globals={viewportFor("iphone14pro")}
    play={chooseLevelInPanel}
/>

<Story name="Learns Dia" play={findDiaLearners} />

<Story name="Weak to fire" play={findWeakToFire} />

<Story name="Learns Dia, weak to fire" play={findDiaLearnersWeakToFire} />

<Story
    name="Resist then drain pressed; no element chosen"
    play={holdResistOrBetter}
/>

<Story
    name="Weak: dark; normal or better: fire and ice; resist or better: elec"
    play={chooseThreeRanges}
/>

<Story
    name="player.level = 5; hidden Personas shown from the panel"
    parameters={atLevel5}
    play={switchHiddenPersonasOn}
/>

<Story
    name="player.level = 5; hidden Personas shown from the list"
    parameters={atLevel5}
    play={pressHiddenPersonas}
/>

<Story name="No Persona found" play={findDiaLearnersWeakToWind} />
