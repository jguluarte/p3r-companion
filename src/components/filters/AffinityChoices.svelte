<script>
    import { AFFINITY, RESISTIBLE_ELEMENT } from "@constants";

    let { editor } = $props();

    const { weak, normal, resist, repel, drain } = AFFINITY;

    const elements = Object.values(RESISTIBLE_ELEMENT);
    const affinities = [weak, normal, resist, AFFINITY.null, repel, drain];
</script>

<group role="group" aria-label="Affinities">
    <header>
        Affinities

        {#if editor.canClear}
            <button onclick={editor.clear}>Clear</button>
        {/if}
    </header>

    <choices>
        {#each elements as element (element)}
            <button
                aria-pressed={editor.isChosen(element)}
                onclick={() => editor.choose(element)}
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
                    aria-pressed={editor.has(affinity)}
                    disabled={!editor.chosen.size}
                    onclick={() => editor.toggle(affinity)}
                >
                    {affinity}
                </button>
            {/each}
        </affinity-list>
    </choices>
</group>
