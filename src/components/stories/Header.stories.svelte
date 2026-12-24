<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { Game } from "@js/core/game.svelte.js";
    import { all as allViewports } from "@viewport";

    import Header from "../Header.svelte";

    const { Story } = defineMeta({
        title: "Header",
        component: Header,
        args: { game: new Game(), showActiveSchedule() {} },
        parameters: { viewport: { options: allViewports } },
    });

    const onRoute = (id) => ({
        sveltekit_experimental: { state: { page: { route: { id } } } },
    });
</script>

<Story name="On the Schedule" parameters={onRoute("/")} />
<Story name="On Personas" parameters={onRoute("/personas")} />
