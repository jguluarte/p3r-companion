<script>
    import GenericActivity from "./Generic.svelte";

    let   { activity, children } = $props();
</script>

<GenericActivity {activity} {children}>

    {#snippet rank()}
        {#if activity.isMaxed}
            <rank>Max rank</rank>
        {:else if activity.hasRankUp}
            <rank>Rank <value>{activity.rank}</value></rank>
        {/if}
    {/snippet}

</GenericActivity>
