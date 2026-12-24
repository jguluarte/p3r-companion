<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { Game } from "@js/core/game.svelte.js";
    import * as fixture from "@js/persona/test/fixtures.js";

    import Header from "../../Header.svelte";
    import PersonaDetail from "../PersonaDetail.svelte";

    const personas = [
        fixture.pixie,
        fixture.silky,
        fixture.omoikane,
        fixture.jackFrost,
    ];

    const registered = [fixture.pixie.name, fixture.omoikane.name];

    const game = new Game(personas, { persona: registered });
    const page = { route: { id: "/personas/[name]" }, data: { game } };

    const { Story } = defineMeta({
        title: "Personas/PersonaDetail",
        component: PersonaDetail,
        render: onItsPage,
        args: { persona: fixture.jackFrost },
        parameters: { sveltekit_experimental: { state: { page } } },
    });

    const on = (screen) => ({ viewport: { value: screen } });

    function chooseFusion({ canvas }) {
        canvas.getByRole("tab", { name: "Fusion" }).click();
    }
</script>

{#snippet onItsPage(args)}
    <Header {game} showActiveSchedule={() => {}} />

    <main>
        <PersonaDetail {...args} />
    </main>
{/snippet}

<Story name="Computer" globals={on("computer")} />
<Story name="iPad landscape" globals={on("iPadLandscape")} />
<Story name="iPad portrait" globals={on("iPadPortrait")} />

<Story
    name="iPad portrait, Fusion"
    globals={on("iPadPortrait")}
    play={chooseFusion}
/>

<Story name="iPhone landscape" globals={on("iPhoneLandscape")} />

<Story
    name="iPhone landscape, Fusion"
    globals={on("iPhoneLandscape")}
    play={chooseFusion}
/>

<Story name="iPhone" globals={on("iPhone")} />
<Story name="iPhone, Fusion" globals={on("iPhone")} play={chooseFusion} />
<Story name="Any size" />

<Story name="Recipes using a Persona" args={{ persona: fixture.omoikane }} />
