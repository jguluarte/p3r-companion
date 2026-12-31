<script>
    let { rule } = $props();
</script>

{#each rule.values as arcana, i (arcana)}
    {#if i > 0}or{/if}

    <arcana data-arcana={arcana}>{arcana}</arcana>
{/each}
