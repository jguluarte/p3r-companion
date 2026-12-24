<script>
    import PageTitle from "@components/PageTitle.svelte";
    import SocialBondList from "@components/social/SocialBondList.svelte";

    let { data } = $props();

    const { game, timeline, majorArcana } = $derived(data);

    const isFormed = (arcana) => {
        const rankUps = timeline.rankUpsOf(arcana);

        return game.activities.bondRank(rankUps) >= 1;
    };

    const formed = $derived([...majorArcana].filter(isFormed));
</script>

<PageTitle name="Social" />

<section>
    <header>Social</header>

    <bonus>
        Each Persona you fuse gets bonus EXP from its Arcana's Social Bond, more
        at higher ranks
    </bonus>

    <SocialBondList {formed} />
</section>
