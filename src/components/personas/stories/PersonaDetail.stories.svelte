<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import jsyaml from "js-yaml";
    import personasYaml from "@data/personas.yaml?raw";

    import { AFFINITY, ELEMENT } from "@constants";
    import { Game } from "@js/core/game.svelte.js";
    import { Persona } from "@js/persona/persona.js";
    import * as fixture from "@js/persona/test/fixtures.js";

    import Header from "../../Header.svelte";
    import PersonaDetail from "../PersonaDetail.svelte";
    import PersonaDetailSketchC from "../PersonaDetailSketchC.svelte";

    const personas = [
        fixture.pixie,
        fixture.silky,
        fixture.omoikane,
        fixture.jackFrost,
    ];

    const registered = [fixture.pixie.name, fixture.omoikane.name];

    const game = new Game(personas, registered);
    const page = { data: { game } };

    const { Story } = defineMeta({
        title: "Personas/PersonaDetail",
        component: PersonaDetail,
        render: inMain,
        parameters: { sveltekit_experimental: { state: { page } } },
    });

    // a few Personas the player can have in April
    const registeredInApril = [
        "Orpheus",
        "Pixie",
        "Apsaras",
        "Nekomata",
        "Jack Frost",
    ];

    const april = new Game(Game.new().personas, registeredInApril);
    const archangel = april.persona("Archangel");

    const archangelYAML = jsyaml
        .load(personasYaml)
        .find(({ name }) => name === archangel.name);

    const archangelWithEachAffinity = Persona.fromYAML({
        ...archangelYAML,
        defenses: {
            [ELEMENT.slash]: AFFINITY.weak,
            [ELEMENT.strike]: AFFINITY.resist,
            [ELEMENT.pierce]: AFFINITY.null,
            [ELEMENT.fire]: AFFINITY.repel,
            [ELEMENT.ice]: AFFINITY.drain,
        },
    });

    // the same game, with its Archangel showing every stamp
    const aprilWithEachAffinity = new Game(
        april.personas.map((persona) =>
            persona === archangel ? archangelWithEachAffinity : persona
        ),
        registeredInApril,
    );

    const onPersonaPage = (game) => ({
        sveltekit_experimental: {
            state: {
                page: {
                    data: { game },
                    route: { id: "/personas/[name]" },
                },
            },
        },
    });

    const on = (screen) => ({ viewport: { value: screen } });
</script>

<script>
    let headerHeight = $state();
</script>

{#snippet inMain(args)}
    <main>
        <PersonaDetail {...args} />
    </main>
{/snippet}

<Story name="PersonaDetail" args={{ persona: fixture.jackFrost }} />

{#snippet sketchC(args)}
    <Header game={april} showActiveSchedule={() => {}} bind:height={headerHeight} />

    <main style:--header-height="{headerHeight}px">
        <PersonaDetailSketchC {...args} />
    </main>
{/snippet}

<Story
    name="Sketch C, iPhone"
    template={sketchC}
    args={{ persona: archangel }}
    parameters={onPersonaPage(april)}
    globals={on("iPhone")}
/>

<Story
    name="Sketch C, iPad portrait"
    template={sketchC}
    args={{ persona: archangel }}
    parameters={onPersonaPage(april)}
    globals={on("iPadPortrait")}
/>

<Story
    name="Sketch C, iPad landscape"
    template={sketchC}
    args={{ persona: archangel }}
    parameters={onPersonaPage(april)}
    globals={on("iPadLandscape")}
/>

<Story
    name="Sketch C, computer"
    template={sketchC}
    args={{ persona: archangel }}
    parameters={onPersonaPage(april)}
    globals={on("computer")}
/>

<Story
    name="Sketch C, any size"
    template={sketchC}
    args={{ persona: archangel }}
    parameters={onPersonaPage(april)}
/>

<Story
    name="Sketch C, stamps 1 (from his)"
    template={sketchC}
    args={{ persona: archangelWithEachAffinity, stamps: "from-his" }}
    parameters={onPersonaPage(aprilWithEachAffinity)}
/>

<Story
    name="Sketch C, stamps 2 (fresh)"
    template={sketchC}
    args={{ persona: archangelWithEachAffinity, stamps: "fresh" }}
    parameters={onPersonaPage(aprilWithEachAffinity)}
/>
