<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { Game } from "@js/core/game.svelte.js";

    import Header from "../../Header.svelte";
    import PersonaOneScreen from "../PersonaOneScreen.svelte";

    const game = Game.new();
    const page = { route: { id: "/personas/[name]" }, data: { game } };

    const { Story } = defineMeta({
        title: "Personas/PersonaDetail",
        component: PersonaOneScreen,
        render: onItsPage,
        args: { persona: game.persona("Jack Frost") },
        parameters: { sveltekit_experimental: { state: { page } } },
    });

    const on = (screen) => ({ viewport: { value: screen } });

    const showFusions = (main) =>
        main.querySelector("input[value='fusions']").click();
</script>

{#snippet onItsPage(args)}
    <Header {game} showActiveSchedule={() => {}} />

    <main>
        <PersonaOneScreen {...args} />
    </main>
{/snippet}

<Story name="Sketch B, computer" globals={on("computer")} />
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
