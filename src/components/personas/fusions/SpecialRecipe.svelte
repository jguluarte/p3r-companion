<script>
    import Persona from "./Persona.svelte";

    let { recipes } = $props();
</script>

{#each recipes as ingredients (ingredients)}
    <intro>To fuse, you need the following:</intro>

    <special-recipe>
        {#each ingredients as ingredient (ingredient.name)}
            <Persona persona={ingredient} />
        {/each}
    </special-recipe>
{:else}
    <none>Keep leveling!</none>
{/each}
