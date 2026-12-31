<script>
    import CarriedPersona from "./CarriedPersona.svelte";

    let { copies } = $props();
</script>

{#if copies.length}
    <carried>
        <title>Carried</title>

        {#each copies as copy (copy.persona.name)}
            <CarriedPersona {copy} />
        {/each}
    </carried>
{/if}
