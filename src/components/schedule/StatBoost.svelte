<script>
    import RankUp from "./RankUp.svelte";
    import Location from "./Location.svelte";
    import CheckOff from "./_checkOff.svelte";

    let { schedule } = $props();
</script>

<stat-boost>
    <CheckOff {schedule}>
        {#snippet tags()}
            <Location {schedule} />
            <stat>{schedule.stat}</stat>
        {/snippet}

        <RankUp name={schedule.stat} rank={schedule.rank} />
    </CheckOff>
</stat-boost>
