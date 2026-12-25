<script>
    import { page } from "$app/state";
    import { MAX_RANK } from "@constants";

    import PersonaLink from "@components/personas/PersonaLink.svelte";

    let { arcana, rank, rewardPersona } = $props();

    const { game } = page.data;

    const isReached = (segment) => segment < rank;
</script>

<social-bond data-arcana={arcana.name}>
    <arcana>{arcana.name}</arcana>
    <rank>Rank <value>{rank}</value>/{MAX_RANK.SOCIAL}</rank>
    <character>{arcana.character}</character>

    <bar aria-hidden="true">
        {#each { length: MAX_RANK.SOCIAL }, segment}
            <segment class:lit={isReached(segment)}></segment>
        {/each}
    </bar>

    {#if game.shouldShowBondRewards}
        <reward>
            <title>Rank {MAX_RANK.SOCIAL} reward</title>

            You can fuse <PersonaLink persona={rewardPersona} />

            {#if arcana.rewardItem}
                <item>You also get the item {arcana.rewardItem}</item>
            {/if}
        </reward>
    {/if}
</social-bond>
