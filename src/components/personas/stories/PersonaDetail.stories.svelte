<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { Game } from "@js/core/game.svelte.js";
    import * as fixture from "@js/persona/test/fixtures.js";
    import { iPadLandscape, computer, onOfferedScreen } from "@screens";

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

    export const page = { route: { id: "/personas/[name]" }, data: { game } };
    export { onItsPage };

    const { Story } = defineMeta({
        title: "Personas/PersonaDetail",
        excludeStories: ["page", "onItsPage"],
        component: PersonaDetail,
        render: onItsPage,
        args: { persona: fixture.jackFrost },
        decorators: [onOfferedScreen],
        parameters: {
            sveltekit_experimental: { state: { page } },
            viewport: { options: { iPadLandscape, computer } },
        },
    });
</script>

{#snippet onItsPage(args)}
    <Header {game} showActiveSchedule={() => {}} />

    <main>
        <PersonaDetail {...args} />
    </main>
{/snippet}

<Story name="Wide" />
