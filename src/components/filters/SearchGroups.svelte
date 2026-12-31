<script>
    let { search, children } = $props();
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

<search-groups>
    {#each search.rules as group, i (group)}
        {#if i}
            {@render glue(search)}
        {/if}

        <rules>
            {#each group.rules as rule, j (rule)}
                {#if j}
                    {@render glue(group)}
                {/if}

                <button title="Clear" onclick={() => search.remove(rule)}>
                    <term>{rule.title}</term>
                    {rule.summary}
                </button>
            {/each}
        </rules>
    {:else}
        {@render children?.()}
    {/each}
</search-groups>
