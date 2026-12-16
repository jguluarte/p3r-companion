<script>
    let { tabs, current } = $props();
</script>

<nav aria-label="Sections">
    {#each tabs.all as tab (tab.id)}
        {#if tab.isDisabled}
            <span class="tab" role="link" aria-disabled="true">{tab.name}</span>

        {:else}
            <a
                class="tab"
                href="#{tab.id}"
                aria-current={tab === current ? "page" : undefined}
            >{tab.name}</a>
        {/if}
    {/each}
</nav>

<style>
    nav {
        display: flex;
        gap: 2px;
    }

    .tab {
        flex: 1;
        display: grid;
        place-items: center;
        min-height: 44px;

        font: 700 12px var(--mono-font);
        letter-spacing: 0.08em;
        text-transform: uppercase;
        text-decoration: none;
        color: var(--dim);

        border-bottom: 3px solid transparent;
    }

    .tab[aria-current="page"] {
        color: var(--ink);
        border-bottom-color: var(--accent);
    }

    .tab[aria-disabled="true"] {
        opacity: 0.4;
        cursor: default;
    }
</style>
