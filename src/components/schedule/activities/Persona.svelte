<script>
    import { page } from "$app/state";

    import FusionIngredients from "./FusionIngredients.svelte";
    import PersonaLink from "@components/personas/PersonaLink.svelte";
    import Compendium from "@components/personas/Compendium.svelte";
    import CompendiumCard from "@components/personas/CompendiumCard.svelte";

    let { persona, canRegister, recentlyAcquiredPersona } = $props();

    const { compendium } = page.data.game;

    // svelte-ignore state_referenced_locally
    let isAcquired = $state(compendium.has(persona));
    let fusionIngredients = $state();

    const recipes = $derived(
        compendium.suggestedRecipesFor(persona, recentlyAcquiredPersona)
    );

    const onchange = () => isAcquired = false;

    function acquire(event) {
        if (event.target === event.currentTarget) isAcquired = true;
    }

    function showIngredients(event) {
        if (canRegister) return;

        event.preventDefault();
        fusionIngredients.show(event.currentTarget);
    }
</script>

<persona
    data-arcana={persona.arcana}
    class={[isAcquired && "acquired"]}
    {onchange}
    ontransitionend={acquire}
>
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
</persona>

{#if !canRegister}
    <FusionIngredients
        {persona}
        {recipes}
        bind:this={fusionIngredients}
    />
{/if}
