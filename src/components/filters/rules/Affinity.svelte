<script>
    let { rule } = $props();
</script>

<element data-element={rule.element}>
    <name>{rule.element}</name>
</element>

{#each rule.values as affinity, i (affinity)}
    {#if i > 0}or{/if}

    <affinity data-affinity={affinity}>{affinity}</affinity>
{/each}
