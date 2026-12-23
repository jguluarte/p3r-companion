<script>
    import GenericActivity from "./Generic.svelte";

    let   { activity } = $props();

    const rankUpText = $derived(`→ ${activity.stat[0]} ${activity.rank}`);
</script>

<GenericActivity {activity}>

    {#if activity.hasRankUp}
        <rank>{rankUpText}</rank>
    {/if}

</GenericActivity>
