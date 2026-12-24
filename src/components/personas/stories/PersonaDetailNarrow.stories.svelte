<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import * as fixture from "@js/persona/test/fixtures.js";

    import PersonaDetail from "../PersonaDetail.svelte";
    import { page, onItsPage } from "./PersonaDetail.stories.svelte";

    const { Story } = defineMeta({
        title: "Personas/PersonaDetail/Narrow",
        component: PersonaDetail,
        render: onItsPage,
        args: { persona: fixture.jackFrost },
        parameters: { sveltekit_experimental: { state: { page } } },
    });

    function chooseFusion({ canvas }) {
        canvas.getByRole("tab", { name: "Fusion", hidden: true }).click();
    }
</script>

<Story name="Battle" />
<Story name="Fusion" play={chooseFusion} />
