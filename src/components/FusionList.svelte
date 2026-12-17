<script>
    let { title, fusions, names, levelOf } = $props();
</script>

<fusion-list>
    <h3>{title} <count>{fusions.length}</count></h3>

    <ol>
        {#each fusions as fusion (fusion)}
            <li>
                <fusion>
                    {@render names(fusion)}

                    {#if fusion.result.isSpecial}
                        <tag>Special</tag>
                    {/if}

                    {#if fusion.sourcesDisagree}
                        <unsure role="img" aria-label="Sources disagree">
                            ?
                        </unsure>
                    {/if}
                </fusion>

                <level>Lv {levelOf(fusion)}</level>
            </li>
        {/each}
    </ol>
</fusion-list>
