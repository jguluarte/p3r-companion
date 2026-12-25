<script>
    import { page } from "$app/state";
    import { MAX_RANK } from "@constants";

    import PersonaLink from "@components/personas/PersonaLink.svelte";

    let { arcana, rank, rewardPersona } = $props();

    const { game } = page.data;
</script>

<social-bond data-arcana={arcana.name}>
    <character>{arcana.character}</character>
    <rank>Rank <value>{rank}</value><most>/{MAX_RANK.SOCIAL}</most></rank>
    <arcana>{arcana.name}</arcana>

    <bar aria-hidden="true">
        {#each { length: MAX_RANK.SOCIAL }, i}
            <segment class:lit={i < rank}></segment>
        {/each}
    </bar>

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
