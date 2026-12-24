<script>
    import { page } from "$app/state";

    import { MAX_RANK } from "@constants";

    let { arcana } = $props();

    const { game, timeline } = page.data;

    const rankUps = $derived(timeline.rankUpsOf(arcana));
    const rank = $derived(game.activities.bondRank(rankUps));
</script>

<social-bond data-arcana={arcana.name}>
    <arcana>{arcana.name}</arcana>
    <rank>Rank {rank}/{MAX_RANK.SOCIAL}</rank>
    <character>{arcana.character}</character>
</social-bond>
