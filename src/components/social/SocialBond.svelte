<script>
    import { page } from "$app/state";
    import { MAX_RANK } from "@constants";

    import PersonaLink from "@components/personas/PersonaLink.svelte";

    let { arcana, rank, rewardPersona } = $props();

    const { game } = page.data;
</script>

<social-bond data-arcana={arcana.name}>
    <card>
        <index aria-hidden="true"></index>
        <emblem aria-hidden="true"></emblem>
        <arcana>{arcana.name}</arcana>
        <character>{arcana.character}</character>

        <rank data-rank={rank}>
            Rank <value>{rank}</value>/{MAX_RANK.SOCIAL}
        </rank>

        {#if game.settings.shouldShowBondRewards}
            <reward>
                <title>Rank {MAX_RANK.SOCIAL} reward</title>

                <persona>
                    <aloud>You can</aloud> fuse
                    <PersonaLink persona={rewardPersona} />
                </persona>

                {#if arcana.rewardItem}
                    <item>
                        <aloud>You also get the</aloud> item
                        <name>{arcana.rewardItem}</name>
                    </item>
                {/if}
            </reward>
        {/if}

        <index aria-hidden="true"></index>
    </card>
</social-bond>
