<script>
    import { page } from "$app/state";
    import { MAX_RANK } from "@constants";

    import PersonaLink from "@components/personas/PersonaLink.svelte";

    let { arcana, rank, rewardPersona } = $props();

    const { game } = page.data;
</script>

<social-bond data-arcana={arcana.name}>
    <arcana>{arcana.name}</arcana>
    <character>{arcana.character}</character>

    <rank>
        <bar>
            {#each { length: MAX_RANK.SOCIAL }, i}
                <segment class:lit={i < rank}></segment>
            {/each}
        </bar>

        <value>{rank}/{MAX_RANK.SOCIAL}</value>
    </rank>

    {#if game.shouldShowBondRewards}
        <reward>
            <title>Rank {MAX_RANK.SOCIAL} reward</title>

            <persona>
                You can fuse <PersonaLink persona={rewardPersona} />
            </persona>

            {#if arcana.rewardItem}
                <item>You also get the item {arcana.rewardItem}</item>
            {/if}
        </reward>
    {/if}
</social-bond>
