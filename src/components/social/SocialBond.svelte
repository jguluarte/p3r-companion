<script>
    import { page } from "$app/state";
    import { MAX_RANK } from "@constants";

    import PersonaLink from "@components/personas/PersonaLink.svelte";

    let { arcana, rank, rewardPersona } = $props();

    const { game } = page.data;
</script>

<social-bond data-arcana={arcana.name}>
    <header>
        <arcana>{arcana.name}</arcana>
        <rank>Rank {rank}/{MAX_RANK.SOCIAL}</rank>
    </header>

    <character>{arcana.character}</character>

    {#if game.shouldShowBondRewards}
        <reward>
            <title>Rank {MAX_RANK.SOCIAL} reward</title>

            You can fuse <PersonaLink persona={rewardPersona} />

            {#if arcana.rewardItem}
                <item>You also get the item {arcana.rewardItem}</item>
            {/if}
        </reward>
    {/if}

    <bar aria-hidden="true">
        {#each { length: MAX_RANK.SOCIAL }, i}
            <segment class:lit={i < rank}></segment>
        {/each}
    </bar>
</social-bond>
