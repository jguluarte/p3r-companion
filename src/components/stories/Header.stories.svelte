<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { april21 } from "@js/schedule/test/fixtures.js";
    import { jackFrost, jackOLantern } from "@js/persona/test/fixtures.js";

    import Header from "../Header.svelte";

    const game = new Game({ schedule: april21.activities });

    const { Story } = defineMeta({
        title: "Header",
        component: Header,
        args: { game, showActiveSchedule() {} },
        ...defaultView(),
    });

    const onRoute = (id) => ({
        sveltekit_experimental: { state: { page: { route: { id } } } },
    });
</script>

<Story name="On the Schedule" parameters={onRoute("/")} />
<Story name="On Personas" parameters={onRoute("/personas")} />

<Story
    name="Carrying a Persona's name"
    args={{ pageName: jackFrost.name }}
    parameters={onRoute("/personas/[name]")}
/>

<Story
    name="Carrying a long name"
    args={{ pageName: jackOLantern.name }}
    parameters={onRoute("/personas/[name]")}
/>
