<script module>
    import jsyaml from "js-yaml";
    import personasYaml from "@data/personas.yaml?raw";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { AFFINITY, ELEMENT } from "@constants";
    import { Game } from "@js/core/game.svelte.js";
    import { Persona } from "@js/persona/persona.js";

    import Header from "../../Header.svelte";
    import PersonaOneScreen from "../PersonaOneScreen.svelte";

    import "./StampSets.scss";

    // a few Personas registered by April, so both looks of a recipe show
    const registered = ["Orpheus", "Pixie", "Apsaras", "Jack Frost", "Silky"];
    const game = new Game(Game.new().personas, registered);
    const page = { route: { id: "/personas/[name]" }, data: { game } };

    const { Story } = defineMeta({
        title: "Personas/PersonaDetail",
        component: PersonaOneScreen,
        render: onItsPage,
        args: { persona: game.persona("Archangel") },
        parameters: { sveltekit_experimental: { state: { page } } },
    });

    const on = (screen) => ({ viewport: { value: screen } });

    const showFusions = (main) =>
        main.querySelector("input[value='fusions']").click();

    // each stamp twice, so it shows on two of the elements' colours
    const { weak, resist, repel, drain } = AFFINITY;
    const stamped = [weak, resist, AFFINITY.null, repel, drain];
    const twiceStamped = [...stamped, ...stamped.toReversed()];

    const defenses = Object.values(ELEMENT).map(
        (element, at) => [element, twiceStamped[at]],
    );

    // the same game, but its Persona carries every stamp
    const withEveryStamp = (raw) => raw.name === "Archangel"
        ? { ...raw, defenses: Object.fromEntries(defenses) }
        : raw;

    const stampedPersonas = jsyaml.load(personasYaml)
        .map(withEveryStamp)
        .map(Persona.fromYAML);

    const stampedGame = new Game(stampedPersonas, registered);
    const stampedPage = { ...page, data: { game: stampedGame } };
    const onStampedPage = {
        sveltekit_experimental: { state: { page: stampedPage } },
    };
</script>

{#snippet onItsPage(args)}
    <Header {game} showActiveSchedule={() => {}} />

    <main>
        <PersonaOneScreen {...args} />
    </main>
{/snippet}

<Story name="Sketch B, computer" globals={on("computer")} />
<Story name="Sketch B, any size" />
<Story name="Sketch B, iPad landscape" globals={on("iPadLandscape")} />
<Story name="Sketch B, iPad portrait" globals={on("iPadPortrait")} />
<Story name="Sketch B, iPhone" globals={on("iPhone")} />

<Story name="Sketch B, iPhone, fusions" globals={on("iPhone")}>
    {#snippet template(args)}
        <Header {game} showActiveSchedule={() => {}} />

        <main {@attach showFusions}>
            <PersonaOneScreen {...args} />
        </main>
    {/snippet}
</Story>

{#snippet withStamps(set)}
    <Header game={stampedGame} showActiveSchedule={() => {}} />

    <main data-stamps={set}>
        <PersonaOneScreen persona={stampedGame.persona("Archangel")} />
    </main>
{/snippet}

<Story name="Sketch B, stamps 1 (from his)" parameters={onStampedPage}>
    {#snippet template()}
        {@render withStamps(1)}
    {/snippet}
</Story>

<Story name="Sketch B, stamps 2 (fresh)" parameters={onStampedPage}>
    {#snippet template()}
        {@render withStamps(2)}
    {/snippet}
</Story>
