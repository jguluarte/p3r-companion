<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { Game } from "@js/core/game.svelte.js";
    import * as fixture from "@js/persona/test/fixtures.js";

    import Header from "@components/Header.svelte";

    import PersonaDetail from "../PersonaDetail.svelte";

    const game = Game.new();

    const page = { data: { game }, route: { id: "/personas/[name]" } };

    const { Story } = defineMeta({
        title: "Sketches/Persona detail",
        component: PersonaDetail,
        render: onItsPage,
        parameters: { sveltekit_experimental: { state: { page } } },
    });
</script>

{#snippet onItsPage(args)}
    <Header {game} showActiveSchedule={() => {}} />

    <main>
        <PersonaDetail {...args} />
    </main>
{/snippet}

<Story name="Sketch A" args={{ persona: fixture.jackFrost }} />
