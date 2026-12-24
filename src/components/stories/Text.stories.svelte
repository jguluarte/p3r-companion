<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { all as allViewports } from "@viewport";
    import { pixie } from "@js/persona/test/fixtures.js";
    import { april21 } from "@js/schedule/test/fixtures.js";

    import Month from "../schedule/Month.svelte";
    import PersonaList from "../personas/PersonaList.svelte";

    const { Story } = defineMeta({
        title: "Text",
        parameters: { viewport: { options: allViewports } },
    });
</script>

<Story name="Titles" asChild>
    <main>
        <section>
            <header>Personas</header>

            <PersonaList personas={[pixie]} />
        </section>

        <Month days={[april21]} />
    </main>
</Story>
