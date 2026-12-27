<script module>
    import personasYaml from "@data/personas.yaml?raw";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { Persona } from "@js/persona/persona.js";

    import Header from "../../Header.svelte";
    import PersonaList from "../PersonaList.svelte";

    const personasPage = { route: { id: "/personas" } };

    const { Story } = defineMeta({
        title: "Personas/PersonaList",
        component: PersonaList,
        render: onItsPage,
        ...defaultView({
            sveltekit_experimental: { state: { page: personasPage } },
        }),
    });

    const header = $state({ height: 0 });

    // between them they show every affinity on every element the data has
    const names = [
        "Onmoraki",
        "Thunderbird",
        "Black Frost",
        "Ganesha",
        "Nebiros",
        "Byakko",
        "Thor",
        "Hell Biker",
        "Melchizedek",
        "Arahabaki",
        "Houou",
        "Michael",
        "Futsunushi",
        "Abaddon",
        "Yamata-no-Orochi",
        "Orpheus Telos",
    ];

    const everyPersona = Persona.everyFromYAML(personasYaml);
    const personaNamed = new Map(everyPersona.map((p) => [p.name, p]));
    const personas = names.map((name) => personaNamed.get(name));
</script>

{#snippet onItsPage(args)}
    <Header
        game={page.data.game}
        showActiveSchedule={() => {}}
        bind:height={header.height}
    />

    <main style:--header-height="{header.height}px">
        <PersonaList {...args} />
    </main>
{/snippet}

<Story name="Default" args={{ personas }} />

<Story name="No Persona" args={{ personas: [] }} />
