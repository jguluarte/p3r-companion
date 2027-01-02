<script module>
    import { defineMeta } from "@storybook/sveltekit";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { april21 } from "@js/schedule/test/fixtures.js";

    import Header from "../Header.svelte";
    import { prepareGame } from "./game.js";
    import { renderHeader } from "./Settings.stories.svelte";
    import {
        detailPage,
        personaPage,
        loadGame as loadPersonaGame,
    } from "../personas/stories/PersonaDetail.stories.svelte";

    export { scrollPastName };

    const { Story } = defineMeta({
        title: "header",
        component: Header,
        render: renderHeader,
        args: { showActiveSchedule() {} },
        ...defaultView({ save: { player_level: 8 } }),
    });

    const showingSchedulePage = {
        page: { route: { id: "/" } },
    };

    const showingPersonaPage = {
        page: personaPage,
    };

    function scrollPastName() {
        const name = document.querySelector("titles name");
        const top = scrollY + name.getBoundingClientRect().bottom;

        window.scrollTo({ top, behavior: "instant" });
    }
</script>

<script>
    const { personas } = page.data;
</script>

<Story
    name="Schedule page"
    parameters={showingSchedulePage}
    beforeEach={prepareGame({ schedule: april21.activities })}
/>

<Story
    name="Persona page, the name scrolled in"
    parameters={showingPersonaPage}
    beforeEach={loadPersonaGame}
    asChild
>
    {@render detailPage(personas.get("Jack Frost"))}
    <span hidden {@attach scrollPastName}></span>
</Story>
