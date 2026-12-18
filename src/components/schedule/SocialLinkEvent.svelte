<script>
    import RankUp from "./RankUp.svelte";
    import Location from "./Location.svelte";
    import CheckOff from "./_checkOff.svelte";

    let { schedule } = $props();

    const arcanaName = $derived(schedule.arcana.name);
    const hasAnswers = $derived(schedule.answers.length > 0);
</script>

<social-link-event data-arcana={arcanaName}>
    <CheckOff {schedule}>
        {#snippet tags()}
            <arcana>{arcanaName}</arcana>
            <Location {schedule} />
        {/snippet}

        <RankUp name={arcanaName} rank={schedule.rank} />

        {#if hasAnswers}
            <answers>
                <header>Answers:</header>

                {#each schedule.answers as choice}
                    <choice>{choice}</choice>
                {/each}
            </answers>
        {/if}
    </CheckOff>
</social-link-event>
