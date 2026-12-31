<script>
    import { page } from "$app/state";

    let { persona } = $props();

    const { game } = page.data;
    const { compendium } = game;

    const isRegistered = $derived(compendium.has(persona));

    function onchange(event) {
        const { checked } = event.currentTarget;

        checked ? compendium.register(persona) : compendium.unregister(persona);
    }
</script>

<input
    type="checkbox"
    checked={isRegistered}
    disabled={!isRegistered && !game.canRegister(persona)}
    {onchange}
/>
