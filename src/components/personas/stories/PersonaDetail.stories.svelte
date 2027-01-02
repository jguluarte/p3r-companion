<script module>
    import { expect, userEvent } from "storybook/test";
    import { defineMeta } from "@storybook/sveltekit";

    import { page } from "$app/state";

    import { defaultView, defaultViewport } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { SaveFile } from "@js/core/storage.svelte.js";
    import * as fixture from "@js/persona/test/fixtures.js";
    import * as schedule from "@js/schedule/test/fixtures.js";
    import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";

    import Stats from "../Stats.svelte";
    import PersonaDetail from "../PersonaDetail.svelte";
    import Layout from "@routes/+layout.svelte";
    import { prepareGame } from "@components/stories/game.js";

    const fusable = ["Pixie", "Silky", "Omoikane", "Jack Frost"];

    const { raw, april21, reachLevel } = schedule;

    const registered = [fixture.pixie.name, fixture.omoikane.name];
    const completed = [reachLevel.id];

    const save = { persona: registered, log: completed };
    const timeline = schedule.createTimeline(raw.reachLevel, raw.stayAwake);

    const byLevel = (first, second) => first.level - second.level;

    const findEarliestPersona = (arcana) =>
        [...page.data.personas.values()]
            .filter((persona) => persona.arcana === arcana)
            .toSorted(byLevel)[0];

    export const personaPage = {
        route: { id: "/personas/[name]" },
        data: { timeline },
    };
    export { renderPage, detailPage, loadGame };

    const atLevel6 = { save: { player_level: 6, persona: [] } };
    const atLevel7 = { save: { player_level: 7 } };
    const ownedArseneAtLevel12 = {
        save: {
            player_level: 12,
            owned_dlc: [fixture.arsene.prerequisites.dlc],
        },
    };
    const jackFrostRegistered = {
        save: { persona: [...registered, fixture.jackFrost.name] },
    };

    const arcanaChart = await loadArcanaChartFromYAML();

    function loadGame({ parameters }) {
        const { data } = parameters.page;

        data.game = new Game({
            personas: fusable.map((name) => data.personas.get(name)),
            arcanaChart,
            schedule: april21.activities,
            saveFile: new SaveFile({ save: { ...save, ...parameters.save } }),
        });
    }

    function addJackFrostToParty({ parameters }) {
        parameters.page.data.game.party.add(fixture.jackFrost);
    }

    async function pressJackFrostCard({ canvas }) {
        const { name } = fixture.jackFrost;

        await userEvent.click(canvas.getByRole("button", { name }));
    }

    async function raiseJackFrostLevel({ canvas }) {
        await userEvent.click(canvas.getByRole("button", { name: "Edit" }));

        const level = canvas.getByLabelText("Jack Frost's level");

        await userEvent.type(level, "12{Enter}");
    }

    function chooseAsAComponent({ canvas }) {
        const findTab = (name) =>
            canvas.getByRole("tab", { name, hidden: true });

        findTab("Fusion").click();
        findTab("As a component").click();
    }

    async function lowerLevel({ canvas }) {
        chooseAsAComponent({ canvas });

        const name = "Lower your level";

        await userEvent.click(canvas.getByRole("button", { name }));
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
        ],
        component: PersonaDetail,
        render: renderPage,
        beforeEach: loadGame,
        args: { name: "Jack Frost" },
        ...defaultView({
            page: personaPage,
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

<Story name="!compendium.has(jackFrost)" decorators={[defaultViewport]} />

<Story
    name="compendium.register(jackFrost);"
    parameters={jackFrostRegistered}
    decorators={[defaultViewport]}
/>

<Story
    name="draft.level = 12;"
    parameters={jackFrostRegistered}
    play={raiseJackFrostLevel}
    decorators={[defaultViewport]}
/>

<Story
    name="party.add(jackFrost);"
    parameters={jackFrostRegistered}
    beforeEach={addJackFrostToParty}
    decorators={[defaultViewport]}
/>

<Story
    name="Registering Jack Frost"
    play={pressJackFrostCard}
    decorators={[defaultViewport]}
/>

<Story
    name="player.level < jackFrost.level;"
    parameters={atLevel7}
    decorators={[defaultViewport]}
/>

<Story
    name="player.level < omoikane.level;"
    parameters={atLevel6}
    decorators={[defaultViewport]}
/>

<Story
    name="player.level < arsene.level; compendium.has(arsene);"
    args={{ name: fixture.arsene.name }}
    parameters={ownedArseneAtLevel12}
    beforeEach={prepareGame({ arcanaChart })}
    play={chooseAsAComponent}
    decorators={[defaultViewport]}
/>

<Story
    name="player.level--; !game.recipesUsing(arsene).length;"
    args={{ name: fixture.arsene.name }}
    parameters={ownedArseneAtLevel12}
    beforeEach={prepareGame({ arcanaChart })}
    play={lowerLevel}
    decorators={[defaultViewport]}
/>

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
