<script>
    import { SvelteSet } from "svelte/reactivity";

    import { AFFINITY, RESISTIBLE_ELEMENT } from "@constants";

    import Element from "@components/personas/Element.svelte";

    let { search } = $props();

    const { weak, normal, resist, repel, drain } = AFFINITY;

    const elements = Object.values(RESISTIBLE_ELEMENT);
    const affinities = [weak, normal, resist, AFFINITY.null, repel, drain];

    const chosen = new SvelteSet();

    const isChosen = (element) => chosen.has(element);

    function toggle(element) {
        isChosen(element) ? chosen.delete(element) : chosen.add(element);
    }

    function filterBy(affinity) {
        search.add(elements.filter(isChosen), affinity);
        chosen.clear();
    }

    function clear() {
        search.clear();
        chosen.clear();
    }
</script>

<group role="group" aria-label="Affinities">
    <header>
        Affinities

        {#if search.isOn || chosen.size}
            <button onclick={clear}>Clear</button>
        {/if}
    </header>

    <choices>
        {#each elements as element (element)}
            {const affinity = $derived(search.affinityTo(element))}

            {#if affinity}
                <Element {element} {affinity} />
            {:else}
                <button
                    aria-pressed={isChosen(element)}
                    onclick={() => toggle(element)}
                >
                    <element data-element={element}>
                        <name>{element}</name>
                    </element>
                </button>
            {/if}
        {/each}

        <affinity-list>
            {#each affinities as affinity (affinity)}
                <button
                    data-affinity={affinity}
                    disabled={!chosen.size}
                    onclick={() => filterBy(affinity)}
                >
                    {affinity}
                </button>
            {/each}
        </affinity-list>
    </choices>

    <filter-summary>
        {#each search.filters as filter (filter)}
            <button title="Clear" onclick={filter.clear}>
                <term>{filter.title}</term>
                {filter.summary}
            </button>
        {:else}
            <none>Choose elements, then their affinity</none>
        {/each}
    </filter-summary>
</group>
