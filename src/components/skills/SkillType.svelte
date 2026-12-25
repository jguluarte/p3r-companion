<script>
    import { ELEMENT } from "@constants";

    import ElementIcon from "@components/ElementIcon.svelte";

    let { type, ...attributes } = $props();

    const isElement = $derived(Object.hasOwn(ELEMENT, type));
</script>

<type {...attributes}>
    {#if isElement} <ElementIcon element={type} /> {/if}

    {type}
</type>
