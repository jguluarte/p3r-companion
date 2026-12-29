<script module>
    import { expect } from "storybook/test";
    import personasYaml from "@data/personas.yaml?raw";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { RESISTIBLE_ELEMENT } from "@constants";
    import { Persona } from "@js/persona/persona.js";
    import { createMenu, showScreenFromMenu } from "@viewport";

    import "@components/stories/layout-matchers.js";
    import { prepareGame } from "@components/stories/game.js";
    import { domSearch } from "@components/stories/layout-test.js";
    import {
        nameLength,
        wordLength,
        findLongest,
    } from "@components/stories/longest-text.js";

    import {
        loadGame,
        renderPage,
        personasPage,
    } from "./PersonasPage.stories.svelte";

    const isDLC = (persona) => persona.isDLC;
    const arcanaLength = ({ arcana }) => arcana.length;

    const personas = Persona.everyFromYAML(personasYaml);

    const everyPersonaShown = { save: { show_all_personas: true } };
    const everyDLCPersonaShown = { save: { show_dlc_personas: true } };
    const longestPersonas = [
        findLongest(personas, { by: nameLength }),
        findLongest(personas, { by: wordLength }),
        findLongest(personas, { by: arcanaLength }),
    ];
    const longestDLCPersonas = [
        findLongest(personas.filter(isDLC), { by: nameLength }),
    ];

    async function expectTextToFit(text, entry) {
        await expect(text).toFitInside(entry);
        await expect(text).toBeFullyVisible();
        await expect(text).not.toOverflow();
        await expect(text).not.toWrapWords();
    }

    async function expectNoOverlap(...cells) {
        for (const [index, cell] of cells.entries()) {
            for (const nextCell of cells.slice(index + 1)) {
                await expect(cell).not.toOverlap(nextCell);
            }
        }
    }

    async function expectColumnAlignment(selector, entry, columns) {
        const cell = domSearch(entry, selector);
        const column = domSearch(columns, selector);

        await expect(cell).toLineUpWith(column);
    }

    async function expectElementAlignment(entry, columns) {
        for (const element of Object.values(RESISTIBLE_ELEMENT)) {
            const selector = `[data-element="${element}"]`;

            await expectColumnAlignment(selector, entry, columns);
        }
    }

    async function expectNameOnOneLine(entry, list) {
        const name = domSearch(entry, "name");
        const card = domSearch(entry, "compendium-card");
        const affinities = domSearch(entry, "elemental-affinities");

        await expect(entry).toFitInside(list);
        await expectTextToFit(name, entry);
        await expect(name).toFitOnOneLine();
        await expectNoOverlap(card, name);
        await expectNoOverlap(card, affinities);
    }

    async function expectAffinitiesInColumns(entry, list) {
        const name = domSearch(entry, "name");
        const columns = domSearch(list, "columns");
        const card = domSearch(entry, "compendium-card");
        const affinities = domSearch(entry, "elemental-affinities");

        await expect(entry).toFitInside(list);
        await expectTextToFit(name, entry);
        await expect(name).toFitOnOneLine();
        await expectNoOverlap(card, name);
        await expectNoOverlap(card, affinities);
        await expect(affinities).toBeBeside(name);
        await expect(affinities.lastElementChild).toBeHoverable();
        await expectElementAlignment(entry, columns);
    }

    async function expectNameBesideAffinities(entry, list) {
        const name = domSearch(entry, "name");
        const columns = domSearch(list, "columns");
        const card = domSearch(entry, "compendium-card");
        const affinities = domSearch(entry, "elemental-affinities");

        await expect(entry).toFitInside(list);
        await expectTextToFit(name, entry);
        await expectNoOverlap(card, name, affinities);
        await expect(affinities).toBeBeside(name);
        await expect(affinities.lastElementChild).toBeHoverable();
        await expectElementAlignment(entry, columns);
    }

    async function expectNameBesideArcana(entry, list) {
        const name = domSearch(entry, "name");
        const arcana = domSearch(entry, "arcana");
        const columns = domSearch(list, "columns");
        const card = domSearch(entry, "compendium-card");
        const affinities = domSearch(entry, "elemental-affinities");

        await expect(entry).toFitInside(list);
        await expectTextToFit(name, entry);
        await expectTextToFit(arcana, entry);
        await expect(arcana).toFitOnOneLine();
        await expectNoOverlap(card, name, arcana, affinities);
        await expect(arcana).toBeBeside(name);
        await expect(affinities).toBeBeside(name);
        await expect(affinities.lastElementChild).toBeHoverable();
        await expectColumnAlignment("arcana", entry, columns);
        await expectElementAlignment(entry, columns);
    }

    async function expectTagBesideName(entry, list) {
        const name = domSearch(entry, "name");
        const tag = domSearch(entry, "tag.dlc");

        await expectNameOnOneLine(entry, list);
        await expectTextToFit(tag, entry);
        await expectNoOverlap(name, tag);
        await expect(tag).toBeBeside(name);
    }

    async function expectTagBesideArcana(entry, list) {
        const name = domSearch(entry, "name");
        const tag = domSearch(entry, "tag.dlc");
        const arcana = domSearch(entry, "arcana");
        const affinities = domSearch(entry, "elemental-affinities");

        await expectNameBesideArcana(entry, list);
        await expectTextToFit(tag, entry);
        await expectNoOverlap(name, arcana, tag, affinities);
        await expect(tag).toBeBeside(name);
    }

    async function expectOfEveryEntry(expectation, { canvasElement, step }) {
        const { game } = page.data;
        const list = domSearch(canvasElement, "persona-list");
        const entries = list.querySelectorAll("persona");

        await document.fonts.ready;
        await expect(entries).toHaveLength(game.personas.length);
        await expect(document.documentElement).not.toOverflow();

        for (const entry of entries) {
            const name = domSearch(entry, "name");

            await step(name.textContent, () => expectation(entry, list));
        }
    }

    const { Story } = defineMeta({
        title: "personas/listView/widths",
        tags: ["!test"],
        render: renderPage,
        beforeEach: loadGame,
        decorators: [showScreenFromMenu],
        parameters: {
            sveltekit_experimental: { state: { page: personasPage } },
        },
    });

    const narrowerThan520px = createMenu("iPhone");
    const narrowerThan550px = createMenu("520px");
    const narrowerThan620px = createMenu("600px");
    const widerThan620px = createMenu(
        "iPadPortrait",
        "iPhoneLandscape",
        "iPadLandscape",
        "computer",
    );
</script>

<Story
    name="narrower than 520px"
    tags={["iPhone"]}
    parameters={narrowerThan520px}
    play={(story) => expectOfEveryEntry(expectNameOnOneLine, story)}
/>

<Story
    name="narrower than 550px"
    tags={["520px"]}
    parameters={narrowerThan550px}
    play={(story) => expectOfEveryEntry(expectAffinitiesInColumns, story)}
/>

<Story
    name="narrower than 620px"
    tags={["600px"]}
    parameters={narrowerThan620px}
    play={(story) => expectOfEveryEntry(expectNameBesideAffinities, story)}
/>

<Story
    name="wider than 620px"
    tags={["680px", "768px", "iPadPortrait", "960px", "1079px", "computer"]}
    parameters={widerThan620px}
    play={(story) => expectOfEveryEntry(expectNameBesideArcana, story)}
/>

<Story
    name="narrower than 520px, the longest names"
    tags={["!dev", "iPhone"]}
    parameters={{ ...narrowerThan520px, ...everyPersonaShown }}
    beforeEach={prepareGame({ personas: longestPersonas })}
    play={(story) => expectOfEveryEntry(expectNameOnOneLine, story)}
/>

<Story
    name="narrower than 550px, the longest names"
    tags={["!dev", "520px"]}
    parameters={{ ...narrowerThan550px, ...everyPersonaShown }}
    beforeEach={prepareGame({ personas: longestPersonas })}
    play={(story) => expectOfEveryEntry(expectAffinitiesInColumns, story)}
/>

<Story
    name="narrower than 620px, the longest names"
    tags={["!dev", "600px"]}
    parameters={{ ...narrowerThan620px, ...everyPersonaShown }}
    beforeEach={prepareGame({ personas: longestPersonas })}
    play={(story) => expectOfEveryEntry(expectNameBesideAffinities, story)}
/>

<Story
    name="wider than 620px, the longest names and Arcana"
    tags={[
        "!dev",
        "680px",
        "768px",
        "iPadPortrait",
        "960px",
        "1079px",
        "computer",
    ]}
    parameters={{ ...widerThan620px, ...everyPersonaShown }}
    beforeEach={prepareGame({ personas: longestPersonas })}
    play={(story) => expectOfEveryEntry(expectNameBesideArcana, story)}
/>

<Story
    name="narrower than 520px, the longest DLC name"
    tags={["!dev", "iPhone"]}
    parameters={{ ...narrowerThan520px, ...everyDLCPersonaShown }}
    beforeEach={prepareGame({ personas: longestDLCPersonas })}
    play={(story) => expectOfEveryEntry(expectTagBesideName, story)}
/>

<Story
    name="wider than 620px, the longest DLC name"
    tags={["!dev", "iPadPortrait", "computer"]}
    parameters={{ ...widerThan620px, ...everyDLCPersonaShown }}
    beforeEach={prepareGame({ personas: longestDLCPersonas })}
    play={(story) => expectOfEveryEntry(expectTagBesideArcana, story)}
/>
