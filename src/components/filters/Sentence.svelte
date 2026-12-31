<script>
    let { sentence, edit } = $props();
</script>

{#if !sentence.isEmpty}
    <search-sentence>
        {#each sentence.phrases as { rule, glue }, i (rule)}
            {#if i}
                <button
                    data-glue={glue}
                    title="Switch"
                    onclick={() => sentence.toggleGlue(rule)}
                >
                    {glue}
                </button>
            {/if}

            <phrase>
                <button onclick={(event) => edit(rule, event)}>
                    <term>{rule.title}</term>
                    {rule.summary}
                </button>

                <button aria-label="Remove" onclick={rule.clear}></button>
            </phrase>
        {/each}
    </search-sentence>
{/if}
