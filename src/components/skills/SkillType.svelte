<script>
    import { ELEMENT } from "@constants";

    import ElementIcon from "../personas/ElementIcon.svelte";

    let { skill, ...attributes } = $props();

    const isElemental = $derived(Object.values(ELEMENT).includes(skill.type));
</script>

<type {...attributes}>
    {#if isElemental}
        <ElementIcon element={skill.type} />
    {/if}
    {skill.type}
</type>
