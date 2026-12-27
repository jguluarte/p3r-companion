<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import "./phone-header-tuning.scss";

    import { defaultView, defaultViewport, onOfferedScreen } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { Persona } from "@js/persona/persona.js";
    import { SaveFile } from "@js/core/storage.svelte.js";
    import * as fixture from "@js/persona/test/fixtures.js";
    import * as schedule from "@js/schedule/test/fixtures.js";
    import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";

    import Header from "../../Header.svelte";
    import PersonaDetail from "../PersonaDetail.svelte";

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

    const header = $state({ height: 0 });

    const phoneHeader = $state({});

    const phoneHeaderAsShipped = {
        name: "Jack Frost",
        isHeartItemShown: true,
        nameSize: 33,
        nameAlignment: "last baseline",
        cardGap: 12,
        headerGap: 16,
        topSpace: 16,
        arcanaAndLevelScale: 100,
        heartItemScale: 100,
        stackLineGap: 8,
    };

    const alignments = {
        "last baseline": "Last baseline",
        center: "Center",
        start: "Top",
    };

    const pixels = (min, max) => ({ control: { type: "range", min, max } });
    const percent = { control: { type: "range", min: 70, max: 130, step: 5 } };

    const phoneHeaderControls = {
        name: {
            control: "select",
            options: ["Jack Frost", "Pixie", "Ara Mitama", "Omoikane"],
        },
        nameSize: pixels(24, 48),
        nameAlignment: {
            control: { type: "select", labels: alignments },
            options: Object.keys(alignments),
        },
        cardGap: pixels(4, 24),
        headerGap: pixels(4, 32),
        topSpace: pixels(0, 32),
        arcanaAndLevelScale: percent,
        heartItemScale: percent,
        stackLineGap: pixels(0, 16),
    };

    const rawPixie = fixture.raw.pixie;
    const pixieOf = (arcana) => Persona.fromYAML({ ...rawPixie, arcana });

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

    const px = (length) => `${length.toFixed(1)}px`;

    function seenSize(element) {
        const { fontSize } = getComputedStyle(element);

        return px(parseFloat(fontSize) * element.currentCSSZoom);
    }

    function measuresPhoneHeader(bench) {
        const find = (selector) => bench.querySelector(selector);
        const style = (selector) => getComputedStyle(find(selector));

        const measure = () => {
            const bar = find("app-header").getBoundingClientRect();
            const name = find("persona nameplate").getBoundingClientRect();
            const stack = find("persona profile").getBoundingClientRect();
            const heartItem = find("persona heart-item item");

            Object.assign(phoneHeader, {
                nameSize: style("persona nameplate").fontSize,
                nameHeight: px(name.height),
                nameTop: px(name.top - bar.bottom),

                stackHeight: px(stack.height),
                stackTop: px(stack.top - bar.bottom),
                isStackBeside: stack.top < name.bottom,

                arcanaSize: seenSize(find("persona profile arcana")),
                levelSize: seenSize(find("persona profile level value")),
                heartItemSize: heartItem ? seenSize(heartItem) : "none",

                alignment: style("persona nameplate").alignSelf,
                cardGap: style("persona nameplate").columnGap,
                headerGap: style("persona header").columnGap,
                topSpace: style("persona").paddingTop,
                lineGap: style("persona profile").rowGap,
            });
        };

        const resized = new ResizeObserver(measure);
        const changed = new MutationObserver(measure);

        resized.observe(bench);
        changed.observe(bench, { attributes: true });
        changed.observe(find("main"), { subtree: true, childList: true });
        measure();

        return () => {
            resized.disconnect();
            changed.disconnect();
        };
    }

    const { Story } = defineMeta({
        title: "Personas/PersonaDetail",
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
    <Header
        game={page.data.game}
        showActiveSchedule={() => {}}
        bind:height={header.height}
    />

    <main style:--header-height="{header.height}px">
        <PersonaDetail {persona} />
    </main>
{/snippet}

<Story name="Default" decorators={[defaultViewport]} />

{#snippet phoneHeaderTuning(args)}
    <phone-header-tuning
        data-heart-item={args.isHeartItemShown}
        style:--name-size="{args.nameSize}px"
        style:--name-alignment={args.nameAlignment}
        style:--card-gap="{args.cardGap}px"
        style:--header-gap="{args.headerGap}px"
        style:--top-space="{args.topSpace}px"
        style:--arcana-and-level-scale={args.arcanaAndLevelScale / 100}
        style:--heart-item-scale={args.heartItemScale / 100}
        style:--stack-line-gap="{args.stackLineGap}px"
        {@attach measuresPhoneHeader}
    >
        {@render onItsPage(args)}

        <readout>
            <reading>
                Name {phoneHeader.nameSize}: box {phoneHeader.nameHeight} tall,
                top {phoneHeader.nameTop} under the bar
            </reading>
            <reading>
                Stack: box {phoneHeader.stackHeight} tall,
                top {phoneHeader.stackTop} under the bar
            </reading>
            <reading>
                Arcana {phoneHeader.arcanaSize}, Level {phoneHeader.levelSize},
                heart item {phoneHeader.heartItemSize}
            </reading>
            <reading>
                Top space {phoneHeader.topSpace}, name to stack
                {phoneHeader.headerGap}, card gap {phoneHeader.cardGap}, line
                gap {phoneHeader.lineGap}, aligned {phoneHeader.alignment}
            </reading>
            <fit>
                {phoneHeader.isStackBeside
                    ? "Stack beside the name"
                    : "Stack dropped under the name"}
            </fit>
        </readout>
    </phone-header-tuning>
{/snippet}

<Story
    name="Phone header tuning"
    template={phoneHeaderTuning}
    args={phoneHeaderAsShipped}
    argTypes={phoneHeaderControls}
    decorators={[onOfferedScreen]}
/>

<Story name="Unmet prerequisites" decorators={[defaultViewport]} asChild>
    {@render onPage(jackFrostWithPrerequisites)}
</Story>

<Story name="Every Arcana" decorators={[defaultViewport]} asChild>
    <Header game={page.data.game} showActiveSchedule={() => {}} />

    <main>
        {#each page.data.arcana.keys() as arcana (arcana)}
            <PersonaDetail persona={pixieOf(arcana)} />
        {/each}
    </main>
</Story>
