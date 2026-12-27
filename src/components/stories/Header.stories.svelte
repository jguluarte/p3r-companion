<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { april21 } from "@js/schedule/test/fixtures.js";
    import { jackFrost, jackOLantern } from "@js/persona/test/fixtures.js";

    import Header from "../Header.svelte";
    import SmallScreenTitle from "../SmallScreenTitle.svelte";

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

    const scrollNameAway = () => scrollTo({ top: innerHeight });
</script>

{#snippet onPageScrolledPast(name)}
    <Header {game} showActiveSchedule={() => {}}>
        <main style:height="200vh">
            <SmallScreenTitle {name} />
        </main>
    </Header>
{/snippet}

<Story name="On the Schedule" parameters={onRoute("/")} />
<Story name="On Personas" parameters={onRoute("/personas")} />

<Story
    name="Carrying a Persona's name"
    parameters={onRoute("/personas/[name]")}
    play={scrollNameAway}
    asChild
>
    {@render onPageScrolledPast(jackFrost.name)}
</Story>

<Story
    name="Carrying a long name"
    parameters={onRoute("/personas/[name]")}
    play={scrollNameAway}
    asChild
>
    {@render onPageScrolledPast(jackOLantern.name)}
</Story>
