<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { AFFINITY, ELEMENT } from "@constants";
    import { Game } from "@js/core/game.svelte.js";
    import { Persona } from "@js/persona/persona.js";
    import * as fixture from "@js/persona/test/fixtures.js";

    import Header from "@components/Header.svelte";

    import PersonaDetail from "../PersonaDetail.svelte";

    // Personas met by April, so the recipes show both looks
    const registered = ["Orpheus", "Pixie", "Apsaras", "Silky", "Jack Frost"];

    const game = new Game(Game.new().personas, registered);

    // A Persona met in April with a long list of recipes
    const archangel = game.persona("Archangel");

    const page = { data: { game }, route: { id: "/personas/[name]" } };

    const { Story } = defineMeta({
        title: "Sketches/Persona detail",
        component: PersonaDetail,
        render: onItsPage,
        parameters: { sveltekit_experimental: { state: { page } } },
    });

    // No Persona met by April wears all five stamps, so a stand-in does
    const stamped = Object.values(AFFINITY).filter(
        (affinity) => affinity !== AFFINITY.normal,
    );

    const stampOn = (element, i) => [element, stamped[i % stamped.length]];

    const everyStamp = Persona.fromYAML({
        ...fixture.raw.pixie,
        name: "Pixie, every stamp",
        defenses: Object.fromEntries(Object.values(ELEMENT).map(stampOn)),
    });
</script>

{#snippet onItsPage(args)}
    <Header {game} showActiveSchedule={() => {}} />

    <main>
        <PersonaDetail {...args} />
    </main>
{/snippet}

<Story name="Sketch A" args={{ persona: archangel }} />

<Story
    name="Sketch A, stamps 1 (from his)"
    args={{ persona: everyStamp, stamps: "from-his" }}
/>

<Story
    name="Sketch A, stamps 2 (fresh)"
    args={{ persona: everyStamp, stamps: "fresh" }}
/>
