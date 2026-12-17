<script>
    let { schedule, color, children } = $props();

    const forced = $derived(schedule.isForced);
</script>

<entry class:forced data-kind={schedule.kind} style:--color={color}>
    <label>
        <input type="checkbox" />

        <text>
            {#if forced}<story>Story</story>{/if}
            {@render children()}
        </text>
    </label>
</entry>
