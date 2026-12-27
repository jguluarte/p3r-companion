<script module>
    import personasYaml from "@data/personas.yaml?raw";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { Persona } from "@js/persona/persona.js";

    import PersonaList from "../PersonaList.svelte";
    import Layout from "../../../routes/+layout.svelte";

    const personasPage = { route: { id: "/personas" } };

    const { Story } = defineMeta({
        title: "personas/listView/list",
        component: PersonaList,
        render: onItsPage,
        ...defaultView({
            sveltekit_experimental: { state: { page: personasPage } },
        }),
    });

    const namesWithEveryAffinity = [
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
    const personas = namesWithEveryAffinity.map(
        (name) => personaNamed.get(name),
    );
</script>

{#snippet onItsPage(args)}
    <Layout data={page.data}>
        <PersonaList {...args} />
    </Layout>
{/snippet}

<Story name="Default" args={{ personas }} />

<Story name="No Persona" args={{ personas: [] }} />
