<script>
    import { page } from "$app/state";

    import { SocialBond } from "@js/social_bond/social_bond.js";

    let { bond } = $props();

    const { game } = page.data;

    const rank = $derived(game.activities.bondRank(bond));
</script>

<social-bond data-arcana={bond.arcana.name}>
    <arcana>{bond.arcana.name}</arcana>
    <rank>Rank {rank}/{SocialBond.MAX_RANK}</rank>
    <character>{bond.character}</character>
</social-bond>
