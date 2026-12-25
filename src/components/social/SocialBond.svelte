<script>
    import { MAX_RANK } from "@constants";

    import PersonaLink from "@components/personas/PersonaLink.svelte";

    let { arcana, rank, grantedPersona } = $props();

    let isRewardShown = $state(false);
    const onclick = () => isRewardShown = !isRewardShown;

    const buttonText = $derived(
        isRewardShown ? `Hide rank ${MAX_RANK.SOCIAL} reward`
                      : `Show rank ${MAX_RANK.SOCIAL} reward`
    );
</script>

<social-bond data-arcana={arcana.name}>
    <arcana>{arcana.name}</arcana>
    <rank>Rank {rank}/{MAX_RANK.SOCIAL}</rank>
    <character>{arcana.character}</character>

    <button aria-expanded={isRewardShown} {onclick}>{buttonText}</button>

    {#if isRewardShown}
        <reward>
            You can fuse <PersonaLink persona={grantedPersona} />

            {#if arcana.rewardItem}
                <item>You also get the item {arcana.rewardItem}</item>
            {/if}
        </reward>
    {/if}
</social-bond>
