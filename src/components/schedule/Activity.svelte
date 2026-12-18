<script>
    import Location from "./Location.svelte";
    import CheckOff from "./_checkOff.svelte";

    let { schedule } = $props();

    const hasType = $derived(schedule.type !== undefined);
</script>

<activity data-type={schedule.type}>
    <CheckOff {schedule}>
        {#snippet tags()}
            {#if hasType}
                <type>{schedule.type}</type>
            {/if}

            <Location {schedule} />
        {/snippet}
    </CheckOff>
</activity>
