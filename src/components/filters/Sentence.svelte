<script>
    let { sentence, edit } = $props();

    const grouping = $derived(sentence.grouping);

    function press(rule, event) {
        grouping.isOpen ? grouping.add(rule) : edit(rule, event);
    }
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
                <button
                    aria-pressed={grouping.isOpen
                        ? grouping.startsWith(rule)
                        : null}
                    onclick={(event) => press(rule, event)}
                >
                    <term>{rule.title}</term>
                    {rule.summary}
                </button>

                <button aria-label="Remove" onclick={rule.clear}></button>
            </phrase>
        {/each}

        {#if grouping.isOffered}
            <button aria-pressed={grouping.isOpen} onclick={grouping.toggle}>
                group
            </button>
        {/if}
    </search-sentence>
{/if}
