<script>
    let { persona } = $props();
</script>

<moveset role="list" aria-label="Moves">
    <title>Moves</title>

    {#each persona.moves as move (move)}
        <move role="listitem">
            {#if move.isInnate}
                <level>Innate</level>
            {:else}
                <level>Lvl <value>{move.level}</value></level>
            {/if}

            <name>{move.skill.name}</name>
            <type>{move.skill.type}</type>
            <cost>{move.skill.cost}</cost>
            <effect>{move.skill.effect}</effect>
        </move>
    {/each}
</moveset>
