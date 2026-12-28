<script module>
    import { expect, userEvent } from "storybook/test";
    import personasYaml from "@data/personas.yaml?raw";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { RESISTIBLE_ELEMENT } from "@constants";
    import { Persona } from "@js/persona/persona.js";
    import { narrowerThan, widerThan } from "@js/widths.js";
    import { timeline } from "@js/schedule/test/fixtures.js";

    import Layout from "@routes/+layout.svelte";
    import PersonasPage from "../+page.svelte";
    import "@components/stories/layout-matchers.js";
    import { setUpGame } from "@components/stories/game.js";
    import { domSearch } from "@components/stories/layout-test.js";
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

    const isNarrowerThan = (width) => matchMedia(narrowerThan(width)).matches;
    const isWiderThan = (width) => matchMedia(widerThan(width)).matches;

    async function expectReadableText(text, entry) {
        await expect(text).toFitInside(entry);
        await expect(text).toBeFullyVisible();
        await expect(text).not.toOverflow();
        await expect(text).not.toWrapWords();
    }

    async function expectInItsColumn(selector, entry, columns) {
        const cell = domSearch(entry, selector);
        const column = domSearch(columns, selector);

        await expect(cell).toLineUpWith(column);
    }

    async function expectReadableName(entry) {
        const name = domSearch(entry, "name");
        const card = domSearch(entry, "compendium-card");
        const affinities = domSearch(entry, "elemental-affinities");

        await expectReadableText(name, entry);
        await expect(name).not.toOverlap(card);

        // the affinities are behind the name here
        if (isNarrowerThan("--persona-list-without-arcana")) {
            await expect(name).toFitOnOneLine();
        } else {
            await expect(name).not.toOverlap(affinities);
        }
    }

    async function expectReadableArcana(entry, columns) {
        const name = domSearch(entry, "name");
        const arcana = domSearch(entry, "arcana");
        const affinities = domSearch(entry, "elemental-affinities");

        await expectReadableText(arcana, entry);
        await expect(arcana).toFitOnOneLine();
        await expect(arcana).toBeBeside(name);
        await expect(arcana).not.toOverlap(name);
        await expect(arcana).not.toOverlap(affinities);
        await expectInItsColumn("arcana", entry, columns);
    }

    async function expectReadableAffinities(entry, columns) {
        const name = domSearch(entry, "name");
        const affinities = domSearch(entry, "elemental-affinities");

        await expect(affinities).toBeBeside(name);
        await expect(affinities.lastElementChild).toBeHoverable();

        for (const element of Object.values(RESISTIBLE_ELEMENT)) {
            const selector = `[data-element="${element}"]`;

            await expectInItsColumn(selector, entry, columns);
        }
    }

    async function expectReadableTag(entry) {
        const tag = domSearch(entry, "tag.dlc");
        const name = domSearch(entry, "name");
        const arcana = domSearch(entry, "arcana");
        const affinities = domSearch(entry, "elemental-affinities");

        await expectReadableText(tag, entry);
        await expect(tag).toBeBeside(name);
        await expect(tag).not.toOverlap(name);

        if (isWiderThan("--persona-list-without-arcana")) {
            await expect(tag).not.toOverlap(affinities);
        }

        if (isWiderThan("--persona-list-with-arcana")) {
            await expect(tag).not.toOverlap(arcana);
        }
    }

    async function expectReadableEntry(entry, list) {
        const card = domSearch(entry, "compendium-card");
        const columns = domSearch(list, "columns");
        const affinities = domSearch(entry, "elemental-affinities");

        await expect(entry).toFitInside(list);
        await expect(card).not.toOverlap(affinities);
        await expectReadableName(entry);

        if (isWiderThan("--phone-wide")) {
            await expectReadableAffinities(entry, columns);
        }

        if (isWiderThan("--persona-list-with-arcana")) {
            await expectReadableArcana(entry, columns);
        }
    }

    async function listPassesItsLayoutChecks({ canvasElement, step }) {
        await document.fonts.ready;

        const { game } = page.data;
        const list = domSearch(canvasElement, "persona-list");
        const entries = document.querySelectorAll("persona-list > persona");

        await expect(entries).toHaveLength(game.personas.length);
        await expect(document.documentElement).not.toOverflow();

        for (const entry of entries) {
            const { textContent } = domSearch(entry, "name");

            await step(textContent, () => expectReadableEntry(entry, list));
        }
    }

    async function tagPassesItsLayoutChecks({ canvasElement, step }) {
        await listPassesItsLayoutChecks({ canvasElement, step });

        const entry = domSearch(canvasElement, "persona-list > persona");

        await expectReadableTag(entry);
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
    const longestNamesAndArcana = {
        personas: [
            findLongest(everyPersona, { by: nameLength }),
            findLongest(everyPersona, { by: wordLength }),
            findLongest(everyPersona, { by: arcanaLength }),
        ],
        save: { show_all_personas: true },
    };
    const longestDLCName = {
        personas: [findLongest(everyPersona.filter(isDLC), { by: nameLength })],
        save: { show_all_personas: true, show_dlc_personas: true },
    };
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
    parameters={longestNamesAndArcana}
    play={listPassesItsLayoutChecks}
/>

<Story
    name="The longest DLC name"
    tags={["!dev"]}
    parameters={longestDLCName}
    play={tagPassesItsLayoutChecks}
/>

<Story
    name="settings.spoilers.shouldShowAllPersonas = true;"
    parameters={everyPersonaShown}
/>

<Story name="With Pixie registered" parameters={pixieRegistered} />

<Story name="Searched by name" play={searchFrost} />
