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

    const fusable = ["Pixie", "Silky", "Omoikane", "Jack Frost"];

    const { raw, april21, reachLevel, stayAwake } = schedule;

    const registered = [fixture.pixie.name, fixture.omoikane.name];
    const completed = [reachLevel.id];

    const save = { persona: registered, log: completed };
    const saveFile = new SaveFile({ save });
    const timeline = schedule.timelineOf(raw.reachLevel, raw.stayAwake);

    const jackFrostWithPrerequisites = Persona.fromYAML({
        ...fixture.raw.jackFrost,
        prerequisite: {
            activity: [reachLevel.id, stayAwake.id],
            bonds: { fool: 2 },
        },
    });

    const byLevel = (first, second) => first.level - second.level;

    const earliestOf = (arcana) =>
        [...page.data.personas.values()]
            .filter((persona) => persona.arcana === arcana)
            .toSorted(byLevel)[0];

    const everyPersona = Persona.everyFromYAML(personasYaml);

    const longest = (personas, lengthOf) =>
        personas.reduce((one, other) =>
            lengthOf(other) > lengthOf(one) ? other : one);

    const nameLength = ({ name }) => name.length;
    const wordLength = ({ name }) =>
        Math.max(...name.split(/\s|-/).map((word) => word.length));
    const heartItemLength = ({ heartItem = "" }) => heartItem.length;
    const hasNoHeartItem = ({ heartItem }) => !heartItem;

    const withoutHeartItem = everyPersona.filter(hasNoHeartItem);

    const longestName = longest(everyPersona, nameLength);
    const longestWord = longest(everyPersona, wordLength);
    const longestHeartItem = longest(everyPersona, heartItemLength);
    const longestNameWithNoHeartItem = longest(withoutHeartItem, nameLength);

    async function headerPassesItsLayoutChecks({ canvasElement, args }) {
        await document.fonts.ready;

        const persona = page.data.personas.get(args.name);
        const header = headerOnThisScreen(canvasElement, persona);

        await expect(header.failures).toEqual([]);
    }

    const rowLayoutWidths = [520, 600, 680, 768, 834, 960, 1079];

    async function headerPassesItsLayoutChecksAtEveryRowWidth(context) {
        const vitest = await import("vitest/browser");

        await headerPassesItsLayoutChecks(context);

        for (const width of rowLayoutWidths) {
            await vitest.page.viewport(width, innerHeight);
            await headerPassesItsLayoutChecks(context);
        }
    }

    export const personaPage = {
        route: { id: "/personas/[name]" },
        data: { timeline },
    };
    export { onItsPage, onPage, loadGame, jackFrostWithPrerequisites };

    async function loadGame({ parameters }) {
        const { data } = parameters.sveltekit_experimental.state.page;
        const arcanaChart = await loadArcanaChartFromYAML();
        const personas = fusable.map((name) => data.personas.get(name));

        data.game = new Game({
            personas,
            arcanaChart,
            schedule: april21.activities,
            saveFile,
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
            "onItsPage",
            "onPage",
            "loadGame",
            "jackFrostWithPrerequisites",
        ],
        component: PersonaDetail,
        render: onItsPage,
        beforeEach: loadGame,
        args: { name: "Jack Frost" },
        ...defaultView({
            sveltekit_experimental: { state: { page: personaPage } },
        }),
    });
</script>

{#snippet onItsPage(args)}
    {@render onPage(page.data.personas.get(args.name))}
{/snippet}

{#snippet onPage(persona)}
    <Layout data={page.data}>
        <PersonaDetail {persona} />
    </Layout>
{/snippet}

{#snippet statsOf(persona)}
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

<Story
    name="Default"
    decorators={[defaultViewport]}
    play={headerPassesItsLayoutChecks}
/>

<!--
    The name has its own row, as large as it reads well. Under it one strip
    holds the Arcana, the Level and the heart item, with the tabs at its
    right end; where the strip is too tight, the heart item drops to its own
    line under the Arcana and Level.
-->
<Story
    name="Name over a profile strip"
    args={{ name: longestName.name }}
    decorators={[defaultViewport]}
    play={headerPassesItsLayoutChecks}
/>

<Story
    name="An ordinary name"
    tags={["!dev"]}
    args={{ name: "Jack Frost" }}
    play={headerPassesItsLayoutChecksAtEveryRowWidth}
/>

<Story
    name="The longest name"
    tags={["!dev"]}
    args={{ name: longestName.name }}
    play={headerPassesItsLayoutChecksAtEveryRowWidth}
/>

<Story
    name="The longest word"
    tags={["!dev"]}
    args={{ name: longestWord.name }}
    play={headerPassesItsLayoutChecksAtEveryRowWidth}
/>

<Story
    name="The longest heart item"
    tags={["!dev"]}
    args={{ name: longestHeartItem.name }}
    play={headerPassesItsLayoutChecksAtEveryRowWidth}
/>

<Story
    name="The longest name with no heart item"
    tags={["!dev"]}
    args={{ name: longestNameWithNoHeartItem.name }}
    play={headerPassesItsLayoutChecksAtEveryRowWidth}
/>

<Story name="Unmet prerequisites" decorators={[defaultViewport]} asChild>
    {@render onPage(jackFrostWithPrerequisites)}
</Story>

<Story name="All Arcana" decorators={[defaultViewport]} asChild>
    <Layout data={page.data}>
        {#each page.data.arcana.keys() as arcana (arcana)}
            <PersonaDetail persona={earliestOf(arcana)} />
        {/each}
    </Layout>
</Story>

<Story name="Stats" play={showsEveryStat} asChild>
    {@render statsOf(fixture.pixie)}
</Story>

<Story name="Stats with scale of 20" play={showsEveryStat} asChild>
    {@render statsOf(fixture.arsene)}
</Story>
