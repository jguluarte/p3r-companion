<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView, onOfferedScreen } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { april21 } from "@js/schedule/test/fixtures.js";

    import Header from "../Header.svelte";
    import {
        onPage,
        loadGame,
        personaPage,
    } from "../personas/stories/PersonaDetail.stories.svelte";

    const game = new Game({ schedule: april21.activities });

    const { Story } = defineMeta({
        title: "Header/Header",
        component: Header,
        args: { game, showActiveSchedule() {} },
        ...defaultView(),
    });

    const onRoute = (id) => ({
        sveltekit_experimental: { state: { page: { route: { id } } } },
    });

    const onPersonaPage = {
        sveltekit_experimental: { state: { page: personaPage } },
    };

    function scrollPastName() {
        const name = document.querySelector("titles name");
        const top = scrollY + name.getBoundingClientRect().bottom;

        window.scrollTo({ top, behavior: "instant" });
    }
</script>

<Story name="On the Schedule" parameters={onRoute("/")} />
<Story name="On Personas" parameters={onRoute("/personas")} />

<Story
    name="Scrolled, with a Persona's name"
    parameters={onPersonaPage}
    beforeEach={loadGame}
    decorators={[onOfferedScreen]}
    asChild
>
    {@render onPage(page.data.personas.get("Jack Frost"))}
    <span hidden {@attach scrollPastName}></span>
</Story>
