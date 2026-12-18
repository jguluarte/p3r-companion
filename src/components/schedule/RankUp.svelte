<script>
    let { name, rank } = $props();

    const hasRank = $derived(rank !== undefined);
</script>

{#if hasRank}
    <rank>→ {name} {rank}</rank>
{/if}
