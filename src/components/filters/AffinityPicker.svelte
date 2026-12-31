<script>
    import { RESISTIBLE_ELEMENT } from "@constants";

    import Group from "./Group.svelte";
    import { affinityScale } from "./affinity-filter.svelte.js";

    let { filter } = $props();

    const elements = Object.values(RESISTIBLE_ELEMENT);
</script>

<affinity-picker role="group" aria-label="Affinities">
    <header>Affinities</header>

    <scale>
        {#each affinityScale as affinity (affinity)}
            <button
                aria-pressed={filter.isHolding(affinity)}
                onclick={() => filter.toggle(affinity)}
            >
                <affinity data-affinity={affinity}>{affinity}</affinity>
            </button>
        {/each}
    </scale>

    <entries>
        {#each filter.entries as entry (entry.title)}
            <button
                title="Clear"
                aria-label="{entry.title}: {entry.summary}"
                aria-current={entry.range.equals(filter.held)}
                data-lowest={entry.range.lowest}
                data-highest={entry.range.highest}
                disabled={!entry.isOn}
                onclick={entry.clear}
            >
                {#each entry.elements as element (element)}
                    <element data-element={element}></element>
                {/each}
            </button>
        {/each}
    </entries>

    {#if filter.heldEntry}
        <Group filter={filter.heldEntry} choices={elements}>
            {#snippet choice(element)}
                <element data-element={element}><name>{element}</name></element>
            {/snippet}
        </Group>
    {/if}
</affinity-picker>
