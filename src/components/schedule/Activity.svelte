<script>
    import { KIND } from "@js/schedule/schedule.js";

    import Entry from "@components/schedule/_entry.svelte";

    let { schedule } = $props();

    const showsKind = $derived(schedule.kind && schedule.kind !== KIND.STAT);
</script>

<Entry {schedule}>
    {#if showsKind}<tag>{schedule.kind}</tag>{/if}
    {#if schedule.stat}<stat>{schedule.stat}</stat>{/if}
    {schedule.text}
    {#if schedule.rank}<rank>→ {schedule.stat} {schedule.rank}</rank>{/if}
</Entry>
