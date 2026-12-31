<script>
    import { AFFINITY, RESISTIBLE_ELEMENT } from "@constants";

    let { search } = $props();

    const { weak, normal, resist, repel, drain } = AFFINITY;

    const elements = Object.values(RESISTIBLE_ELEMENT);
    const affinities = [weak, normal, resist, AFFINITY.null, repel, drain];
</script>

<group role="group" aria-label="Affinities">
    <header>
        Affinities

        {#if search.canClear}
            <button onclick={search.clear}>Clear</button>
        {/if}
    </header>

    <choices>
        {#each elements as element (element)}
            <button
                class={{ searched: search.isSearched(element) }}
                aria-pressed={search.isChosen(element)}
                onclick={() => search.choose(element)}
            >
                <element data-element={element}>
                    <name>{element}</name>
                </element>
            </button>
        {/each}

        <affinity-list>
            {#each affinities as affinity (affinity)}
                <button
                    data-affinity={affinity}
                    aria-pressed={search.has(affinity)}
                    disabled={!search.chosen.size}
                    onclick={() => search.toggle(affinity)}
                >
                    {affinity}
                </button>
            {/each}
        </affinity-list>
    </choices>
</group>
