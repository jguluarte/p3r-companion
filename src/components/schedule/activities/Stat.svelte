<script>
    import GenericActivity from "./Generic.svelte";

    let   { activity, children } = $props();

    const rankUpText = $derived(`→ ${activity.stat[0]} ${activity.rank}`);
</script>

<GenericActivity {activity} {children}>

    {#snippet withTitle()}
        {#if activity.hasRankUp}
            <rank>{rankUpText}</rank>
        {/if}
    {/snippet}

</GenericActivity>
