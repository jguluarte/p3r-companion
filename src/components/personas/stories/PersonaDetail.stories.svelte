<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { Game } from "@js/core/game.svelte.js";
    import * as fixture from "@js/persona/test/fixtures.js";

    import Header from "../../Header.svelte";
    import PersonaDetail from "../PersonaDetail.svelte";
    import PersonaDetailSketchC from "../PersonaDetailSketchC.svelte";

    const { Story } = defineMeta({
        title: "Personas/PersonaDetail",
        component: PersonaDetail,
        render: inMain,
    });

    const game = Game.new();
    const jackFrost = game.persona("Jack Frost");

    const onPersonaPage = {
        sveltekit_experimental: {
            state: { page: { route: { id: "/personas/[name]" } } },
        },
    };

    const on = (screen) => ({ viewport: { value: screen } });
</script>

<script>
    let headerHeight = $state();
</script>

{#snippet inMain(args)}
    <main>
        <PersonaDetail {...args} />
    </main>
{/snippet}

<Story name="PersonaDetail" args={{ persona: fixture.jackFrost }} />

{#snippet sketchC()}
    <Header {game} showActiveSchedule={() => {}} bind:height={headerHeight} />

    <main style:--header-height="{headerHeight}px">
        <PersonaDetailSketchC persona={jackFrost} />
    </main>
{/snippet}

<Story
    name="Sketch C, iPhone"
    template={sketchC}
    parameters={onPersonaPage}
    globals={on("iPhone")}
/>

<Story
    name="Sketch C, iPad portrait"
    template={sketchC}
    parameters={onPersonaPage}
    globals={on("iPadPortrait")}
/>

<Story
    name="Sketch C, iPad landscape"
    template={sketchC}
    parameters={onPersonaPage}
    globals={on("iPadLandscape")}
/>

<Story
    name="Sketch C, computer"
    template={sketchC}
    parameters={onPersonaPage}
    globals={on("computer")}
/>
