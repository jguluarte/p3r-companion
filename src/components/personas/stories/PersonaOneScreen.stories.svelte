<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { Game } from "@js/core/game.svelte.js";

    import Header from "../../Header.svelte";
    import PersonaOneScreen from "../PersonaOneScreen.svelte";

    // a few Personas registered by April, so both looks of a row show
    const registered = [
        "Pixie",
        "Angel",
        "Silky",
        "Orpheus",
        "Apsaras",
        "Jack Frost",
    ];

    const game = new Game(Game.new().personas, registered);
    const page = { route: { id: "/personas/[name]" }, data: { game } };

    // Fortuna's recipe as svelte-special-recipes records it, with two of its
    // three ingredients registered, as that branch's story shows it
    const fortuna = game.persona("Fortuna");

    fortuna.recipe = ["Angel", "Silky", "Unicorn"];

    const { Story } = defineMeta({
        title: "Personas/PersonaDetail",
        component: PersonaOneScreen,
        render: onItsPage,
        args: { persona: game.persona("Archangel") },
        parameters: { sveltekit_experimental: { state: { page } } },
    });

    const on = (screen) => ({ viewport: { value: screen } });

    function selectFusion({ canvas }) {
        canvas.getByRole("tab", { name: "Fusion" }).click();
    }
</script>

{#snippet onItsPage(args)}
    <Header {game} showActiveSchedule={() => {}} />

    <main>
        <PersonaOneScreen {...args} />
    </main>
{/snippet}

<Story name="Sketch D, computer" globals={on("computer")} />
<Story name="Sketch D, iPad landscape" globals={on("iPadLandscape")} />
<Story name="Sketch D, iPad portrait, Battle" globals={on("iPadPortrait")} />

<Story
    name="Sketch D, iPad portrait, Fusion"
    globals={on("iPadPortrait")}
    play={selectFusion}
/>

<Story name="Sketch D, iPhone landscape" globals={on("iPhoneLandscape")} />
<Story name="Sketch D, iPhone, Battle" globals={on("iPhone")} />

<Story
    name="Sketch D, iPhone, Fusion"
    globals={on("iPhone")}
    play={selectFusion}
/>

<Story name="Sketch D, any size" />
<Story name="Sketch D, special fusion" args={{ persona: fortuna }} />
