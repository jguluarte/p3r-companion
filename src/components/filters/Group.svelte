<script>
    let { filter, choices, choice, children } = $props();
</script>

<group role="group" aria-label={filter.title}>
    <header>
        {filter.title}

        {#if filter.canClear}
            <button onclick={filter.clear}>Clear</button>
        {/if}
    </header>

    {@render children?.()}

    <choices>
        {#each choices as value (value)}
            <button
                aria-pressed={filter.has(value)}
                onclick={() => filter.toggle(value)}
            >
                {@render choice(value)}
            </button>
        {/each}
    </choices>
</group>
