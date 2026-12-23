<script>
    import { page } from "$app/state";

    let { persona, ...attributes } = $props();

    const { compendium } = page.data.game;

    function onchange(event) {
        const { checked } = event.currentTarget;

        checked ? compendium.register(persona) : compendium.unregister(persona);
    }
</script>

<input
    type="checkbox"
    checked={compendium.has(persona)}
    {onchange}
    {...attributes}
/>
