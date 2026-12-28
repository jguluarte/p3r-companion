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
    import { setUpGame } from "@components/stories/game.js";
    import { domSearch } from "@components/stories/layout-test.js";
    import {
        nameLength,
        wordLength,
        findLongest,
    } from "@components/stories/longest-text.js";
    import {
        FitsInside,
        IsAdjacent,
        IsHoverable,
        EdgeAlignBoth,
        HasNoOverflow,
        DoesNotOverlap,
        IsFullyVisible,
        StaysOnOneLine,
        DoesNotBreakWords,
    } from "@components/stories/layout-checks.js";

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

    const findFailures = (checks) =>
        checks.map(({ failure }) => failure).filter(Boolean);

    async function listPassesItsLayoutChecks({ canvasElement }) {
        await document.fonts.ready;

        const { game } = page.data;
        const list = domSearch(canvasElement, "persona-list");
        const columns = domSearch(list, "columns");
        const entries = document.querySelectorAll("persona-list > persona");

        await expect(entries).toHaveLength(game.personas.length);

        for (const entry of entries) {
            const name = domSearch(entry, "name");
            const card = domSearch(entry, "compendium-card");
            const arcana = domSearch(entry, "arcana");
            const affinities = domSearch(entry, "elemental-affinities");

            const checks = [
                new FitsInside(entry, list),

                new FitsInside(name, entry),
                new HasNoOverflow(name),
                new IsFullyVisible(name),
                new DoesNotBreakWords(name),

                new DoesNotOverlap(card, name),
                new DoesNotOverlap(card, affinities),
            ];

            // the affinities are behind the name here
            if (isNarrowerThan("--persona-list-without-arcana")) {
                checks.push(new StaysOnOneLine(name));
            } else {
                checks.push(new DoesNotOverlap(name, affinities));
            }

            if (isWiderThan("--phone-wide")) {
                checks.push(
                    new IsAdjacent(affinities, name),
                    new IsHoverable(affinities.lastElementChild),
                );

                for (const element of Object.values(RESISTIBLE_ELEMENT)) {
                    const selector = `[data-element="${element}"]`;
                    const affinity = domSearch(affinities, selector);
                    const column = domSearch(columns, selector);

                    checks.push(new EdgeAlignBoth(affinity, column));
                }
            }

            if (isWiderThan("--persona-list-with-arcana")) {
                checks.push(
                    new FitsInside(arcana, entry),
                    new HasNoOverflow(arcana),
                    new IsFullyVisible(arcana),
                    new StaysOnOneLine(arcana),

                    new IsAdjacent(arcana, name),
                    new DoesNotOverlap(name, arcana),
                    new DoesNotOverlap(arcana, affinities),
                    new EdgeAlignBoth(arcana, domSearch(columns, "arcana")),
                );
            }

            await expect(findFailures(checks), name.textContent).toEqual([]);
        }

        const { failure } = new HasNoOverflow(document.documentElement);

        await expect(failure).toBeUndefined();
    }

    async function tagPassesItsLayoutChecks({ canvasElement }) {
        await listPassesItsLayoutChecks({ canvasElement });

        const entry = domSearch(canvasElement, "persona-list > persona");
        const tag = domSearch(entry, "tag.dlc");
        const name = domSearch(entry, "name");
        const arcana = domSearch(entry, "arcana");
        const affinities = domSearch(entry, "elemental-affinities");

        const checks = [
            new FitsInside(tag, entry),
            new HasNoOverflow(tag),
            new IsFullyVisible(tag),
            new DoesNotBreakWords(tag),

            new IsAdjacent(tag, name),
            new DoesNotOverlap(name, tag),
        ];

        if (isWiderThan("--persona-list-without-arcana")) {
            checks.push(new DoesNotOverlap(tag, affinities));
        }

        if (isWiderThan("--persona-list-with-arcana")) {
            checks.push(new DoesNotOverlap(arcana, tag));
        }

        await expect(findFailures(checks), name.textContent).toEqual([]);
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
