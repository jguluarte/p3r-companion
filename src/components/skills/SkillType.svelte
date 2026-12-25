<script>
    import { ELEMENT } from "@constants";

    import ElementIcon from "@components/personas/ElementIcon.svelte";

    let { type, ...attributes } = $props();

    const isElement = $derived(Object.values(ELEMENT).includes(type));
</script>

<type data-type={type} {...attributes}>
    {#if isElement}<ElementIcon element={type} />{/if}
    {type}
</type>
