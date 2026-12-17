<script module>
    import { Fusions } from "@js/fusion/fusions.js";
    import { ALL_PERSONAS } from "@js/persona/persona.js";

    const withoutDLC = ALL_PERSONAS.filter((persona) => !persona.isDLC);
    const fusions = new Fusions(withoutDLC);
</script>

<script>
    import { page } from "$app/state";

    import PageTitle from "@components/PageTitle.svelte";
    import SkillList from "@components/SkillList.svelte";
    import StatGraph from "@components/StatGraph.svelte";
    import AffinityStrip from "@components/AffinityStrip.svelte";
    import PersonaHeading from "@components/PersonaHeading.svelte";
    import PersonaFusions from "@components/PersonaFusions.svelte";

    const isAddressed = (persona) => persona.slug === page.params.slug;
    const persona = $derived(ALL_PERSONAS.find(isAddressed));

    let compendiumView = $state(false);
</script>

{#if persona}
    <PageTitle name={persona.name} />

    <article
        class="persona"
        class:compendium={compendiumView}
        style:--arcana-color={persona.arcana.color}
    >
        <PersonaHeading {persona} bind:compendiumView />
        <AffinityStrip {persona} />
        <StatGraph {persona} />
        <SkillList {persona} />

        {#if !persona.isDLC}
            <PersonaFusions {persona} {fusions} />
        {/if}
    </article>
{:else}
    <PageTitle name="Personas" />

    <p>
        There's no Persona at this address.
        <a href="#/personas">All Personas</a>
    </p>
{/if}
