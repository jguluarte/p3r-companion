<script>
    import { MAX_RANK } from "@constants";

    import PageTitle from "@components/PageTitle.svelte";
    import SocialBond from "@components/social/SocialBond.svelte";

    let { data } = $props();

    const bondRank = (arcana) => data.game.bond(arcana.name);

    const isMax = (rank) => rank === MAX_RANK.SOCIAL;

    const findRewardPersona = (arcana) => {
        const isReward = (persona) => {
            const bonds = persona.prerequisites.bonds ?? {};
            const needsOneBond = Object.keys(bonds).length === 1;

            return needsOneBond && isMax(bonds[arcana.name]);
        };

        return [...data.personas.values()].find(isReward);
    };
</script>

<PageTitle name="Social" />

<section>
    <header>Social</header>

    <intro>
        Each Persona you fuse gets bonus EXP from its Arcana's Social Bond, more
        at higher ranks
    </intro>

    <social-bond-list>
        {#each data.game.socialBonds as arcana (arcana.name)}
            <SocialBond
                {arcana}
                rank={bondRank(arcana)}
                rewardPersona={findRewardPersona(arcana)}
            />
        {:else}
            <card-back aria-hidden="true"></card-back>

            <none>Keep playing to unlock your first social bond!</none>
        {/each}
    </social-bond-list>
</section>
