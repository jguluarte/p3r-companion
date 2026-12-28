<script module>
    import { expect } from "storybook/test";
    import personasYaml from "@data/personas.yaml?raw";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView, defaultViewport } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { Persona } from "@js/persona/persona.js";
    import { SaveFile } from "@js/core/storage.svelte.js";
    import * as fixture from "@js/persona/test/fixtures.js";
    import * as schedule from "@js/schedule/test/fixtures.js";
    import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";

    import Stats from "../Stats.svelte";
    import PersonaDetail from "../PersonaDetail.svelte";
    import Layout from "@routes/+layout.svelte";
    import { headerOnThisScreen } from "./persona-header.js";
    import {
        nameLength,
        wordLength,
        findLongest,
    } from "@components/stories/longest-text.js";

    const fusable = ["Pixie", "Silky", "Omoikane", "Jack Frost"];

    const { raw, april21, reachLevel, stayAwake } = schedule;

    const registered = [fixture.pixie.name, fixture.omoikane.name];
    const completed = [reachLevel.id];

    const save = { persona: registered, log: completed };
    const timeline = schedule.createTimeline(raw.reachLevel, raw.stayAwake);

    const jackFrostWithPrerequisites = Persona.fromYAML({
        ...fixture.raw.jackFrost,
        prerequisite: {
            activity: [reachLevel.id, stayAwake.id],
            bonds: { fool: 2 },
        },
    });

    const byLevel = (first, second) => first.level - second.level;

    const findEarliestPersona = (arcana) =>
        [...page.data.personas.values()]
            .filter((persona) => persona.arcana === arcana)
            .toSorted(byLevel)[0];

    const everyPersona = Persona.everyFromYAML(personasYaml);

    const heartItemLength = ({ heartItem = "" }) => heartItem.length;
    const arcanaHeartItemLength = ({ arcana, heartItem = "" }) =>
        arcana.length + heartItem.length;
    const hasNoHeartItem = ({ heartItem }) => !heartItem;

    const personasWithoutHeartItem = everyPersona.filter(hasNoHeartItem);

    const longestName = findLongest(everyPersona, { by: nameLength });
    const longestWord = findLongest(everyPersona, { by: wordLength });
    const longestHeartItem = findLongest(everyPersona, { by: heartItemLength });
    const longestNameWithNoHeartItem = findLongest(personasWithoutHeartItem, {
        by: nameLength,
    });
    const longestArcanaHeartItem = findLongest(everyPersona, {
        by: arcanaHeartItemLength,
    });

    async function headerPassesItsLayoutChecks({ canvasElement, args }) {
        await document.fonts.ready;

        const persona = page.data.personas.get(args.name);
        const header = headerOnThisScreen(canvasElement, persona);

        await expect(header.failures).toEqual([]);
    }

    export const personaPage = {
        route: { id: "/personas/[name]" },
        data: { timeline },
    };
    export { renderPage, detailPage, loadGame, jackFrostWithPrerequisites };

    async function loadGame({ parameters }) {
        const { data } = parameters.sveltekit_experimental.state.page;
        const arcanaChart = await loadArcanaChartFromYAML();
        const personas = fusable.map((name) => data.personas.get(name));

        data.game = new Game({
            personas,
            arcanaChart,
            schedule: april21.activities,
            saveFile: new SaveFile({ save }),
        });
    }

    async function showsEveryStat({ canvas, canvasElement }) {
        const persona = canvasElement.querySelector("persona");
        const { right } = persona.getBoundingClientRect();
        const attributes = canvas.getAllByRole("img");

        await expect(attributes).toHaveLength(5);

        for (const attribute of attributes) {
            const bar = attribute.querySelector("bar").getBoundingClientRect();

            await expect(bar.width).toBeGreaterThan(0);
            await expect(bar.right).toBeLessThanOrEqual(right);
        }
    }

    const { Story } = defineMeta({
        title: "personas/detail",
        excludeStories: [
            "personaPage",
            "renderPage",
            "detailPage",
            "loadGame",
            "jackFrostWithPrerequisites",
        ],
        component: PersonaDetail,
        render: renderPage,
        beforeEach: loadGame,
        args: { name: "Jack Frost" },
        ...defaultView({
            sveltekit_experimental: { state: { page: personaPage } },
        }),
    });
</script>

{#snippet renderPage(args)}
    {@render detailPage(page.data.personas.get(args.name))}
{/snippet}

{#snippet detailPage(persona)}
    <Layout data={page.data}>
        <PersonaDetail {persona} />
    </Layout>
{/snippet}

{#snippet stats(persona)}
    <main>
        <persona data-arcana={persona.arcana}>
            <identity>
                <Stats {persona} />
            </identity>

            <battle>
                <Stats {persona} />
            </battle>
        </persona>
    </main>
{/snippet}

<!--
    The tests also run a "testedOnExtraScreens" story on extraTestScreens.
    "!dev" is Storybook's own: it keeps a story out of the menu, and the tests
    still run it.
-->
<Story
    name="Default"
    tags={["testedOnExtraScreens"]}
    decorators={[defaultViewport]}
    play={headerPassesItsLayoutChecks}
/>

<Story
    name="The longest name"
    tags={["testedOnExtraScreens"]}
    decorators={[defaultViewport]}
    args={{ name: longestName.name }}
    play={headerPassesItsLayoutChecks}
/>

<Story
    name="The longest word"
    tags={["!dev", "testedOnExtraScreens"]}
    args={{ name: longestWord.name }}
    play={headerPassesItsLayoutChecks}
/>

<Story
    name="The longest heart item"
    tags={["!dev", "testedOnExtraScreens"]}
    args={{ name: longestHeartItem.name }}
    play={headerPassesItsLayoutChecks}
/>

<Story
    name="The longest Arcana and heart item"
    tags={["!dev", "testedOnExtraScreens"]}
    args={{ name: longestArcanaHeartItem.name }}
    play={headerPassesItsLayoutChecks}
/>

<Story
    name="The longest name with no heart item"
    tags={["!dev", "testedOnExtraScreens"]}
    args={{ name: longestNameWithNoHeartItem.name }}
    play={headerPassesItsLayoutChecks}
/>

<Story name="Unmet prerequisites" decorators={[defaultViewport]} asChild>
    {@render detailPage(jackFrostWithPrerequisites)}
</Story>

<Story name="All Arcana" decorators={[defaultViewport]} asChild>
    <Layout data={page.data}>
        {#each page.data.arcana.keys() as arcana (arcana)}
            <PersonaDetail persona={findEarliestPersona(arcana)} />
        {/each}
    </Layout>
</Story>

<Story name="Stats" play={showsEveryStat} asChild>
    {@render stats(fixture.pixie)}
</Story>

<Story name="Stats with scale of 20" play={showsEveryStat} asChild>
    {@render stats(fixture.arsene)}
</Story>
