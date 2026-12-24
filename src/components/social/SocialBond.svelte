<script>
    import { page } from "$app/state";

    import { SocialBond } from "@js/social_bond/social_bond.js";

    import PersonaLink from "@components/personas/PersonaLink.svelte";

    let { bond } = $props();

    const { game } = page.data;

    let isRewardShown = $state(false);
    const onclick = () => isRewardShown = !isRewardShown;

    const rank = $derived(game.activities.rankOf(bond));
    const rewardPersona = $derived(game.persona(bond.reward.persona));

    const buttonText = $derived(
        isRewardShown ? `Hide rank ${SocialBond.MAX_RANK} reward`
                      : `Show rank ${SocialBond.MAX_RANK} reward`
    );
</script>

<social-bond data-arcana={bond.arcana.name}>
    <arcana>{bond.arcana.name}</arcana>
    <rank>Rank {rank}/{SocialBond.MAX_RANK}</rank>
    <character>{bond.character}</character>

    <button aria-expanded={isRewardShown} {onclick}>{buttonText}</button>

    {#if isRewardShown}
        <reward>
            You can fuse <PersonaLink persona={rewardPersona} />

            {#if bond.reward.item}
                <item>You also get the item {bond.reward.item}</item>
            {/if}
        </reward>
    {/if}
</social-bond>
