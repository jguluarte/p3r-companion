<script>
    import Entry from "@components/schedule/_entry.svelte";

    let { schedule } = $props();

    const arcana = $derived(schedule.arcana);
    const answers = $derived(schedule.answers?.join(", "));
</script>

<Entry {schedule} color={arcana.color}>
    <arcana>{arcana.name}</arcana>
    {schedule.text}
    {#if schedule.rank}<rank>→ {arcana.name} {schedule.rank}</rank>{/if}
    {#if answers}<answers>({answers})</answers>{/if}
</Entry>
