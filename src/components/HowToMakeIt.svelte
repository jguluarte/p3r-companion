<script>
    import PersonaLink from "@components/PersonaLink.svelte";

    let { fusions } = $props();

    const lowestLevelsFirst = (one, other) => {
        const byLevelNeeded = one.levelNeeded - other.levelNeeded;

        return byLevelNeeded || one.totalLevel - other.totalLevel;
    };

    const rows = $derived(fusions.toSorted(lowestLevelsFirst));
</script>

<fusion-list>
    <h3>How to make it <count>{fusions.length}</count></h3>

    <ol>
        {#each rows as fusion (fusion)}
            <li>
                <fusion>
                    {#each fusion.ingredients as ingredient, index (ingredient)}
                        {#if index > 0}+{/if}
                        <PersonaLink persona={ingredient} />
                    {/each}

                    {#if fusion.result.isSpecial}
                        <tag>Special</tag>
                    {/if}

                    {#if fusion.sourcesDisagree}
                        <unsure role="img" aria-label="Sources disagree">
                            ?
                        </unsure>
                    {/if}
                </fusion>

                <level>Lv {fusion.levelNeeded}</level>
            </li>
        {/each}
    </ol>
</fusion-list>
