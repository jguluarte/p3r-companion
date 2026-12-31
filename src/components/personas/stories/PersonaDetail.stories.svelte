<script module>
    import { addons } from "storybook/preview-api";
    import { expect, userEvent } from "storybook/test";
    import { defineMeta } from "@storybook/sveltekit";
    import { UPDATE_STORY_ARGS } from "storybook/internal/core-events";

    import { page } from "$app/state";

    import { STAT } from "@constants";
    import { defaultView, defaultViewport } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { Persona } from "@js/persona/persona.js";
    import { SaveFile } from "@js/core/storage.svelte.js";
    import { PersonaCopy } from "@js/persona/copy.svelte.js";
    import * as fixture from "@js/persona/test/fixtures.js";
    import * as schedule from "@js/schedule/test/fixtures.js";
    import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";

    import Stats from "../Stats.svelte";
    import PersonaDetail from "../PersonaDetail.svelte";
    import Layout from "@routes/+layout.svelte";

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

    export const personaPage = {
        route: { id: "/personas/[name]" },
        data: { timeline },
    };
    export { renderPage, detailPage, loadGame, jackFrostWithPrerequisites };

    const atLevel5 = { save: { player_level: 5 } };
    const jackFrostRegistered = {
        save: { persona: [...registered, fixture.jackFrost.name] },
    };

    async function loadGame({ parameters }) {
        const { data } = parameters.page;
        const arcanaChart = await loadArcanaChartFromYAML();

        data.game = new Game({
            personas: fusable.map((name) => data.personas.get(name)),
            skills: [...data.skills.values()],
            arcanaChart,
            schedule: april21.activities,
            saveFile: new SaveFile({ save: { ...save, ...parameters.save } }),
        });
    }

    async function pressJackFrostCard({ canvas }) {
        const { name } = fixture.jackFrost;

        await userEvent.click(canvas.getByRole("button", { name }));
    }

    const leveledUp = new PersonaCopy({
        level: 12,
        stats: [
            [STAT.strength, 7],
            [STAT.magic, 13],
            [STAT.endurance, 10],
            [STAT.agility, 9],
            [STAT.luck, 6],
        ],
        moves: ["Bufu", "Pulinpa", "Mabufu", "Agi"],
    });

    const registerJackFrost = (copy) => () => {
        const { compendium } = page.data.game;

        compendium.register(fixture.jackFrost, copy);

        return () => compendium.unregister(fixture.jackFrost);
    };

    async function raiseLevelTo12({ canvas, args }) {
        if (!args.editing) return;

        const press = (name) =>
            userEvent.click(canvas.getByRole("button", { name }));

        await press("1");
        await press("2");
    }

    const updateEditing = (storyId) => (editing) =>
        addons.getChannel().emit(UPDATE_STORY_ARGS, {
            storyId,
            updatedArgs: { editing },
        });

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
    name="Registering Jack Frost"
    play={pressJackFrostCard}
    decorators={[defaultViewport]}
/>

<Story
    name="compendium.register(jackFrost, leveledUp);"
    beforeEach={registerJackFrost(leveledUp)}
    decorators={[defaultViewport]}
/>

<Story
    name="editMode.level.value = 12;"
    args={{ editing: true }}
    beforeEach={registerJackFrost()}
    play={raiseLevelTo12}
    decorators={[defaultViewport]}
>
    {#snippet template(args, { id })}
        <Layout data={page.data}>
            <PersonaDetail
                persona={page.data.personas.get(args.name)}
                bind:editing={() => args.editing, updateEditing(id)}
            />
        </Layout>
    {/snippet}
</Story>

<Story
    name="Unmet prerequisites"
    parameters={atLevel5}
    decorators={[defaultViewport]}
    asChild
>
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
