<script>
    import GenericActivity from "./Generic.svelte";

    let   { activity, children } = $props();

    const rankUpText = $derived(
        activity.isMaxed ? "Max rank" : `Rank ${activity.rank}`
    );
</script>

<GenericActivity {activity} {children}>

    {#snippet rankUp()}
        {#if activity.hasRankUp}
            <rank>{rankUpText}</rank>
        {/if}
    {/snippet}

</GenericActivity>
