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
            {const asked = $derived(search.affinitiesTo(element))}

            <button
                aria-pressed={search.isPressed(element)}
                onclick={() => search.press(element)}
            >
                <element data-element={element}>
                    <name>{element}</name>

                    <stamps>
                        {#each asked as affinity (affinity)}
                            <stamp data-affinity={affinity} title={affinity}>
                            </stamp>
                        {/each}
                    </stamps>
                </element>
            </button>
        {/each}

        <affinity-list>
            {#each affinities as affinity (affinity)}
                <button
                    data-affinity={affinity}
                    aria-pressed={search.hasAffinity(affinity)}
                    disabled={!search.elements.length}
                    onclick={() => search.toggleAffinity(affinity)}
                >
                    {affinity}
                </button>
            {/each}
        </affinity-list>
    </choices>
</group>
