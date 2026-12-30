<script>
    import { page } from "$app/state";

    import FusionIngredients from "./FusionIngredients.svelte";
    import PersonaLink from "@components/personas/PersonaLink.svelte";
    import Compendium from "@components/personas/Compendium.svelte";
    import CompendiumCard from "@components/personas/CompendiumCard.svelte";

    let { persona, canRegister, recentlyAcquiredPersona } = $props();

    const { compendium } = page.data.game;

    let fusionIngredients = $state();

    const recipes = $derived(
        compendium.suggestedRecipesFor(persona, recentlyAcquiredPersona)
    );

    function showIngredients(event) {
        if (canRegister) return;

        event.preventDefault();
        fusionIngredients.show(event.currentTarget);
    }
</script>

<label>
    <Compendium
        {persona}
        aria-disabled={!canRegister}
        onclick={showIngredients}
    />
    <CompendiumCard {persona} aria-hidden="true" />

    <text>
        <PersonaLink {persona} />
        <level>Lvl {persona.level}</level>
    </text>
</label>

{#if !canRegister}
    <FusionIngredients
        {persona}
        {recipes}
        bind:this={fusionIngredients}
    />
{/if}
