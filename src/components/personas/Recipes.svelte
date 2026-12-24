<script>
    import { page } from "$app/state";

    import PersonaLink from "./PersonaLink.svelte";

    let { persona } = $props();

    const { normalFusion, compendium } = page.data.game;

    const isRegistered = (pair) =>
        pair.every((ingredient) => compendium.has(ingredient));

    const recipes = $derived(
        normalFusion.recipesFor(persona)
    );

    const registered = $derived(
        recipes.filter((pair) => isRegistered(pair))
    );

    const unregistered = $derived(
        recipes.filter((pair) => !isRegistered(pair))
    );
</script>

<recipes>
    <title>Recipes</title>

    {#each registered as pair}
        <pair>
            {#each pair as ingredient (ingredient.name)}
                <ingredient data-arcana={ingredient.arcana.name}>
                    <name><PersonaLink persona={ingredient} /></name>
                    <arcana>{ingredient.arcana.name}</arcana>
                    <level>Lv {ingredient.level}</level>
                </ingredient>
            {/each}
        </pair>
    {/each}

    {#if unregistered.length}
        <unregistered>
            Hidden until registered: {unregistered.length}
        </unregistered>
    {/if}

    {#if !recipes.length}
        <none>None</none>
    {/if}
</recipes>
