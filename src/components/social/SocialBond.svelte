<script>
    import { page } from "$app/state";
    import { MAX_RANK } from "@constants";

    import PersonaLink from "@components/personas/PersonaLink.svelte";

    let { arcana, rank, rewardPersona } = $props();

    const { settings } = page.data.game;
</script>

<social-bond data-arcana={arcana.name}>
    <arcana>{arcana.name}</arcana>
    <rank>Rank {rank}/{MAX_RANK.SOCIAL}</rank>
    <character>{arcana.character}</character>

    {#if settings.spoilers.shouldShowBondRewards}
        <reward>
            <title>Rank {MAX_RANK.SOCIAL} reward</title>

            You can fuse <PersonaLink persona={rewardPersona} />

            {#if arcana.rewardItem}
                <item>You also get the item {arcana.rewardItem}</item>
            {/if}
        </reward>
    {/if}
</social-bond>
