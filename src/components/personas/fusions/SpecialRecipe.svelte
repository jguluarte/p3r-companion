<script>
    import Persona from "./Persona.svelte";

    let { ingredients } = $props();
</script>

{#if ingredients}
    <intro>To fuse, you need the following:</intro>

    <special-recipe>
        {#each ingredients as ingredient (ingredient.name)}
            <Persona persona={ingredient} />
        {/each}
    </special-recipe>
{:else}
    <none>Keep leveling!</none>
{/if}
