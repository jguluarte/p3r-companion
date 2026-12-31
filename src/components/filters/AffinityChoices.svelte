<script>
    import Element from "@components/personas/Element.svelte";

    import { AffinityFilter } from "./any-filter.svelte.js";

    let { filter } = $props();

    const id = $props.id();

    const element = $derived(filter.element);
    const soleAffinity = $derived(
        filter.affinities.length === 1 ? filter.affinities[0] : null,
    );
</script>

<affinity-filter>
    <button
        class={{ active: filter.isOn }}
        aria-label={element}
        aria-description={filter.summary}
        popovertarget={id}
    >
        <element data-element={element} data-affinity={soleAffinity}>
            <name>{element}</name>

            {#each filter.affinities as affinity (affinity)}
                <affinity>{affinity}</affinity>
            {:else}
                <affinity>any</affinity>
            {/each}
        </element>
    </button>

    <choices {id} popover="auto">
        {#each AffinityFilter.choices as affinity (affinity)}
            <button
                aria-pressed={filter.has(affinity)}
                onclick={() => filter.toggle(affinity)}
            >
                <Element {element} {affinity} />
            </button>
        {/each}
    </choices>
</affinity-filter>
