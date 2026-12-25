<script>
    import PageTitle from "@components/PageTitle.svelte";
    import SocialBond from "@components/social/SocialBond.svelte";

    let { data } = $props();

    const { game, timeline, arcana } = $derived(data);

    const rankOf = (bond) => {
        const rankUps = timeline.rankUpsOf(bond);

        return game.activities.bondRank(rankUps);
    };

    const isFormed = (bond) => rankOf(bond) >= 1;

    const formed = $derived([...arcana.values()].filter(isFormed));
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
            {#each formed as bond (bond.name)}
                <SocialBond arcana={bond} rank={rankOf(bond)} />
            {/each}
        </social-bond-list>
    {:else}
        <p>
            Keep playing to unlock your first social bond!
        </p>
    {/if}
</section>
