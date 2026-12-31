<script>
    let { search, open, children } = $props();

    function reopen(group, event) {
        group.reopen();
        open?.(event);
    }
</script>

{#snippet glue(group)}
    <button
        data-glue={group.glue}
        title="Switch to {group.otherGlue}"
        onclick={group.toggleGlue}
    >
        {group.glue}
    </button>
{/snippet}

{#snippet words(rule)}
    <term>{rule.title}</term>
    {rule.summary}
{/snippet}

<search-groups>
    {#each search.rules as group, i (group)}
        {#if i}
            {@render glue(search)}
        {/if}

        <rules>
            {#each group.rules as rule, j (rule)}
                {const clear = () => search.remove(rule)}

                {#if j}
                    {@render glue(group)}
                {/if}

                {#if group.reopen}
                    <rule>
                        <button
                            title="Change"
                            onclick={(event) => reopen(group, event)}
                        >
                            {@render words(rule)}
                        </button>

                        <button title="Clear" onclick={clear}></button>
                    </rule>
                {:else}
                    <button title="Clear" onclick={clear}>
                        {@render words(rule)}
                    </button>
                {/if}
            {/each}
        </rules>
    {:else}
        {@render children?.()}
    {/each}
</search-groups>
