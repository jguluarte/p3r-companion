<script>
    import AffinityChoices from "./AffinityChoices.svelte";

    let { filters } = $props();
</script>

<group role="group" aria-label="Affinities">
    <header>Affinities</header>

    <elemental-affinities>
        {#each filters as filter (filter.element)}
            <AffinityChoices {filter} />
        {/each}
    </elemental-affinities>
</group>
