<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import jsyaml from "js-yaml";
    import personasYaml from "@data/personas.yaml?raw";

    import { AFFINITY, ELEMENT } from "@constants";
    import { Game } from "@js/core/game.svelte.js";
    import { Persona } from "@js/persona/persona.js";

    import Header from "@components/Header.svelte";

    import PersonaDetail from "../PersonaDetail.svelte";

    // Personas met by April, so the recipes show both looks
    const registered = ["Orpheus", "Pixie", "Apsaras", "Silky", "Jack Frost"];

    const personas = Game.new().personas;
    const game = new Game(personas, registered);

    // A Persona met in April with a long list of recipes
    const archangel = game.persona("Archangel");

    const route = { id: "/personas/[name]" };
    const page = { data: { game }, route };

    const { Story } = defineMeta({
        title: "Sketches/Persona detail",
        component: PersonaDetail,
        render: onItsPage,
        parameters: { sveltekit_experimental: { state: { page } } },
    });

    // No Persona met by April wears all five stamps, so Archangel wears them
    // in a game of its own, where its recipes still lead to it
    const stamped = Object.values(AFFINITY).filter(
        (affinity) => affinity !== AFFINITY.normal,
    );

    const stampOn = (element, i) => [element, stamped[i % stamped.length]];

    const everyStamp = Persona.fromYAML({
        ...jsyaml.load(personasYaml).find(({ name }) => name === archangel.name),
        defenses: Object.fromEntries(Object.values(ELEMENT).map(stampOn)),
    });

    const stampedGame = new Game(
        personas.map((persona) => persona === archangel ? everyStamp : persona),
        registered,
    );

    const stampedPage = { data: { game: stampedGame }, route };

    const onStampedPage = {
        sveltekit_experimental: { state: { page: stampedPage } },
    };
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
    parameters={onStampedPage}
/>

<Story
    name="Sketch A, stamps 2 (fresh)"
    args={{ persona: everyStamp, stamps: "fresh" }}
    parameters={onStampedPage}
/>
