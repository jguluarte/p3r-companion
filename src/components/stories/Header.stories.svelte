<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView, showScreenFromMenu } from "@viewport";
    import { april21 } from "@js/schedule/test/fixtures.js";

    import Header from "../Header.svelte";
    import { prepareGame } from "./game.js";
    import { renderHeader } from "./Settings.stories.svelte";
    import {
        detailPage,
        personaPage,
        loadGame as loadPersonaGame,
    } from "../personas/stories/PersonaDetail.stories.svelte";

    const { Story } = defineMeta({
        title: "header",
        component: Header,
        render: renderHeader,
        args: { showActiveSchedule() {} },
        ...defaultView(),
    });

    const showingSchedulePage = {
        sveltekit_experimental: { state: { page: { route: { id: "/" } } } },
    };

    const showingPersonaPage = {
        sveltekit_experimental: { state: { page: personaPage } },
    };

    function scrollPastName() {
        const name = document.querySelector("titles name");
        const top = scrollY + name.getBoundingClientRect().bottom;

        window.scrollTo({ top, behavior: "instant" });
    }
</script>

<Story
    name="Default"
    parameters={showingSchedulePage}
    beforeEach={prepareGame({ schedule: april21.activities })}
/>

<Story
    name="Persona"
    parameters={showingPersonaPage}
    beforeEach={loadPersonaGame}
    decorators={[showScreenFromMenu]}
    asChild
>
    {@render detailPage(page.data.personas.get("Jack Frost"))}
    <span hidden {@attach scrollPastName}></span>
</Story>
