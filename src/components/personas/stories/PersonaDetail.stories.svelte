<script module>
    import { expect, userEvent } from "storybook/test";
    import { addons } from "storybook/preview-api";
    import personasYaml from "@data/personas.yaml?raw";
    import { defineMeta } from "@storybook/sveltekit";
    import { UPDATE_STORY_ARGS } from "storybook/internal/core-events";

    import { page } from "$app/state";

    import { STAT, VERSION } from "@constants";
    import { defaultView, defaultViewport } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { Persona } from "@js/persona/persona.js";
    import { SaveFile } from "@js/core/storage.svelte.js";
    import { PersonaCopy } from "@js/persona/copy.svelte.js";
    import * as fixture from "@js/persona/test/fixtures.js";
    import * as schedule from "@js/schedule/test/fixtures.js";
    import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";
    import { nameLength, findLongest } from "@components/stories/longest-text.js";

    import Stats from "../Stats.svelte";
    import PersonaDetail from "../PersonaDetail.svelte";
    import EditModeControl from "./EditModeControl.svelte";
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
    export {
        renderPage,
        renderEditablePage,
        detailPage,
        loadGame,
        registerEditedCopy,
        jackFrostWithPrerequisites,
    };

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

    const editedCopy = PersonaCopy.fromDefault(fixture.jackFrost);

    editedCopy.level = 12;
    editedCopy.stats.set(STAT.magic, 13);
    editedCopy.stats.set(STAT.endurance, 10);
    editedCopy.learn("Mabufu");
    editedCopy.learn("Dia");

    const fullCopy = new PersonaCopy(editedCopy.saved);

    fullCopy.learn("Sonic Punch");
    fullCopy.learn("Freeze Boost");
    fullCopy.learn("Agi");
    fullCopy.learn("Zio");

    function registerCopy({ parameters }, copy) {
        const { compendium } = parameters.page.data.game;

        compendium.dropDraft(fixture.jackFrost);
        compendium.register(fixture.jackFrost, copy);

        return () => compendium.unregister(fixture.jackFrost);
    }

    const registerEditedCopy = (context) => registerCopy(context, editedCopy);
    const registerFullCopy = (context) => registerCopy(context, fullCopy);

    function learnSonicPunchInDraft(context) {
        const { compendium } = context.parameters.page.data.game;
        const unregister = registerEditedCopy(context);

        compendium.startDraft(fixture.jackFrost);

        const draft = compendium.draftOf(fixture.jackFrost);

        draft.learn("Sonic Punch");
        compendium.keepDraft(fixture.jackFrost, draft);

        return unregister;
    }

    const partyCopy = new PersonaCopy(editedCopy.saved);

    partyCopy.level = 20;
    partyCopy.stats.set(STAT.magic, 19);
    partyCopy.forget("Dia");

    function addToParty(context, copy) {
        const { party } = context.parameters.page.data.game;

        party.add(fixture.jackFrost, copy);

        return registerEditedCopy(context);
    }

    const addPartyCopy = (context) => addToParty(context, partyCopy);
    const addEditedCopy = (context) => addToParty(context, editedCopy);

    const findRibbon = ({ canvas }) =>
        canvas.getByRole("button", { name: "In the party" });

    async function askToLeaveParty(context) {
        await userEvent.click(findRibbon(context));

        const question = { name: "Remove from party?" };
        const popup = context.canvas.getByRole("dialog", question);

        await expect(popup).toBeVisible();
    }

    async function leaveParty(context) {
        await userEvent.click(findRibbon(context));

        await expect(context.canvas.queryByRole("dialog")).toBeNull();
        await expect(findRibbon(context)).not.toBePressed();
    }

    const personas = Persona.everyFromYAML(personasYaml);
    const longestName = findLongest(personas, { by: nameLength });

    function registerLongestName({ parameters }) {
        const { compendium } = parameters.page.data.game;

        compendium.register(longestName);

        return () => compendium.unregister(longestName);
    }

    async function pressJackFrostCard({ canvas }) {
        const { name } = fixture.jackFrost;

        await userEvent.click(canvas.getByRole("button", { name }));
    }

    async function raiseLevel({ canvas }) {
        const raise = { name: "Raise level" };

        await userEvent.click(await canvas.findByRole("button", raise));
    }

    const findKnown = ({ canvas }) =>
        canvas.getByRole("status", { name: "Moves known" });

    async function learnIceBoost(context) {
        await raiseLevel(context);

        await expect(findKnown(context)).toHaveTextContent("5 / 8");
    }

    async function learnIceBoostWithoutSpace(context) {
        await raiseLevel(context);

        const known = findKnown(context);
        const save = { name: "Save changes" };

        await expect(known).toHaveTextContent("Too many moves 9 / 8");
        await expect(context.canvas.getByRole("button", save)).toBeDisabled();
    }

    async function expectVersion({ canvas }, version) {
        const card = canvas.getByRole("group", { name: version });

        await expect(card).toHaveAttribute("title", version);
    }

    async function showPartyVersion(context) {
        await pressJackFrostCard(context);
        await expectVersion(context, VERSION.PARTY);
    }

    async function showDefaultVersion(context) {
        await showPartyVersion(context);
        await pressJackFrostCard(context);
        await expectVersion(context, VERSION.DEFAULT);
    }

    async function showCompendiumVersion(context) {
        await showDefaultVersion(context);
        await pressJackFrostCard(context);
        await expectVersion(context, VERSION.COMPENDIUM);
    }

    function updateArgs(storyId, updatedArgs) {
        const channel = addons.getChannel();

        channel.emit(UPDATE_STORY_ARGS, { storyId, updatedArgs });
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
            "renderEditablePage",
            "detailPage",
            "loadGame",
            "registerEditedCopy",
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

{#snippet renderEditablePage(args, { id })}
    {const persona = $derived(page.data.personas.get(args.name))}

    <Layout data={page.data}>
        <EditModeControl
            {persona}
            editing={args.editing}
            onchange={(editing) => updateArgs(id, { editing })}
        />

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
    name="compendium.register(jackFrost, editedCopy);"
    beforeEach={registerEditedCopy}
    decorators={[defaultViewport]}
/>

<Story
    name="Edit pressed on the edited copy"
    args={{ editing: true }}
    template={renderEditablePage}
    beforeEach={registerEditedCopy}
    decorators={[defaultViewport]}
/>

<Story
    name="Edit pressed on the longest name"
    args={{ name: longestName.name, editing: true }}
    template={renderEditablePage}
    beforeEach={registerLongestName}
    decorators={[defaultViewport]}
/>

<Story
    name="draft.learn(sonicPunch);"
    beforeEach={learnSonicPunchInDraft}
    decorators={[defaultViewport]}
/>

<Story
    name="draft.changeLevel(13) && draft.canLearn"
    args={{ editing: true }}
    template={renderEditablePage}
    beforeEach={registerEditedCopy}
    play={learnIceBoost}
    decorators={[defaultViewport]}
/>

<Story
    name="draft.changeLevel(13) && draft.hasTooManyMoves"
    args={{ editing: true }}
    template={renderEditablePage}
    beforeEach={registerFullCopy}
    play={learnIceBoostWithoutSpace}
    decorators={[defaultViewport]}
/>

<Story
    name="party.has(jackFrost) && version === 'Default'"
    beforeEach={addPartyCopy}
    play={showDefaultVersion}
    decorators={[defaultViewport]}
/>

<Story
    name="party.has(jackFrost) && version === 'Compendium'"
    beforeEach={addPartyCopy}
    play={showCompendiumVersion}
    decorators={[defaultViewport]}
/>

<Story
    name="party.has(jackFrost) && version === 'Party'"
    beforeEach={addPartyCopy}
    play={showPartyVersion}
    decorators={[defaultViewport]}
/>

<Story
    name="party.remove(jackFrost) && partyCopy.level !== editedCopy.level"
    beforeEach={addPartyCopy}
    play={askToLeaveParty}
    decorators={[defaultViewport]}
/>

<Story
    name="party.remove(jackFrost) && partyCopy.matches(editedCopy)"
    beforeEach={addEditedCopy}
    play={leaveParty}
    decorators={[defaultViewport]}
/>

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
