<script>
    import GenericActivity from "./Generic.svelte";

    let   { activity, children } = $props();

    const isMaxed = $derived(activity.rank === activity.constructor.MAX_RANK);
    const rank = $derived(isMaxed ? "maxed" : activity.rank);
    const rankUpText = $derived(`→ ${activity.stat[0]} ${rank}`);
</script>

<GenericActivity {activity} {children}>

    {#snippet withTitle()}
        {#if activity.hasRankUp}
            <rank>{rankUpText}</rank>
        {/if}
    {/snippet}

</GenericActivity>
