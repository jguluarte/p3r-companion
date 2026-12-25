<script>
    import PageTitle from "@components/PageTitle.svelte";
    import SocialBond from "@components/social/SocialBond.svelte";

    let { data } = $props();

    const { game, timeline } = $derived(data);
    const { activities } = $derived(game);

    const bondRanks = $derived(timeline.bondRanks(activities));

    const rankOf = (arcana) => bondRanks.get(arcana.name);

    const isFormed = (arcana) => rankOf(arcana) >= 1;

    const formed = $derived([...data.arcana.values()].filter(isFormed));
</script>

<PageTitle name="Social" />

<section>
    <header>Social</header>

    <bonus>
        Each Persona you fuse gets bonus EXP from its Arcana's Social Bond, more
        at higher ranks
    </bonus>

    {#if formed.length}
        <social-bond-list>
            {#each formed as arcana (arcana.name)}
                <SocialBond {arcana} rank={rankOf(arcana)} />
            {/each}
        </social-bond-list>
    {:else}
        <p>
            Keep playing to unlock your first social bond!
        </p>
    {/if}
</section>
