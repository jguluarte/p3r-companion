<script>
    import { MAX_RANK } from "@constants";

    import PageTitle from "@components/PageTitle.svelte";
    import SocialBond from "@components/social/SocialBond.svelte";

    let { data } = $props();

    const rankOf = (arcana) => data.game.bond(arcana.name);

    const isFormed = (arcana) => rankOf(arcana) >= 1;

    const formed = $derived([...data.arcana.values()].filter(isFormed));

    const isMax = (rank) => rank === MAX_RANK.SOCIAL;

    const rewardPersonaOf = (arcana) => {
        const isReward = (persona) => {
            const bonds = persona.prerequisites.bonds ?? {};
            const needsOneBond = Object.keys(bonds).length === 1;

            return needsOneBond && isMax(bonds[arcana.name]);
        };

        return [...data.personas.values()].find(isReward);
    };
</script>

<PageTitle name="Social" />

<social-bond-list>
    <list-head>
        <bonus>
            Each Persona you fuse gets bonus EXP from its Arcana's Social
            Bond, more at higher ranks
        </bonus>

        <columns>
            <arcana>Arcana</arcana>
            <character>Character</character>
            <rank>Rank</rank>

            {#if data.game.shouldShowBondRewards}
                <reward>Rank {MAX_RANK.SOCIAL} reward</reward>
            {/if}
        </columns>
    </list-head>

    {#each formed as arcana (arcana.name)}
        <SocialBond
            {arcana}
            rank={rankOf(arcana)}
            rewardPersona={rewardPersonaOf(arcana)}
        />
    {/each}

    {#if !formed.length}
        <p>
            Keep playing to unlock your first social bond!
        </p>
    {/if}
</social-bond-list>
