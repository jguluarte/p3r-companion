<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView, onOfferedScreen } from "@viewport";
    import { april21 } from "@js/schedule/test/fixtures.js";

    import { loadGameWith } from "./game.js";
    import Header from "../Header.svelte";
    import {
        onPage,
        personaPage,
        loadGame as loadPersonaGame,
    } from "../personas/stories/PersonaDetail.stories.svelte";

    const { Story } = defineMeta({
        title: "header",
        component: Header,
        render: withItsGame,
        args: { showActiveSchedule() {} },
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

{#snippet withItsGame(args)}
    <Header {...args} game={page.data.game} />
{/snippet}

<Story
    name="Default"
    parameters={onRoute("/")}
    beforeEach={loadGameWith({ schedule: april21.activities })}
/>

<Story
    name="Persona"
    parameters={onPersonaPage}
    beforeEach={loadPersonaGame}
    decorators={[onOfferedScreen]}
    asChild
>
    {@render onPage(page.data.personas.get("Jack Frost"))}
    <span hidden {@attach scrollPastName}></span>
</Story>
