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

<Story
    name="The longest name"
    tags={["!dev"]}
    args={{ name: longestName.name }}
    play={headerPassesItsLayoutChecks}
/>

<Story
    name="The longest word"
    tags={["!dev"]}
    args={{ name: longestWord.name }}
    play={headerPassesItsLayoutChecks}
/>

<Story
    name="The longest heart item"
    tags={["!dev"]}
    args={{ name: longestHeartItem.name }}
    play={headerPassesItsLayoutChecks}
/>

<Story
    name="The longest name with no heart item"
    tags={["!dev"]}
    args={{ name: longestNameWithNoHeartItem.name }}
    play={headerPassesItsLayoutChecks}
/>

<!--
The Battle and Fusion switch is the phone's full-width tab row at every width
under the card layout: a row of its own between the header and the panel,
held under the app header while the page scrolls. The header above it is the
phone's line too: the name at the left, and the Arcana, Level and heart item
gathered at the right on the name's baseline, or flush right under the name
when they don't fit beside it.
-->
<Story
    name="The switch on its own row"
    decorators={[defaultViewport]}
    args={{ name: longestName.name }}
    play={headerPassesItsLayoutChecks}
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
