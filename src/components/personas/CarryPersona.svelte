<script>
    import { page } from "$app/state";

    import { Copy, carried, registered } from "./copy.svelte.js";

    let { persona } = $props();

    const { compendium } = page.data.game;

    const registeredCopy = $derived(registered.get(persona));
    const canCarryRegistered = $derived(
        compendium.has(persona) && !registeredCopy.isDefault,
    );

    const carryFresh = () => carried.add(new Copy(persona));
    const carryRegistered = () => carried.add(registeredCopy.duplicate());
</script>

<carry-persona>
    <title>Carry</title>

    <button onclick={carryFresh}>Fresh</button>

    {#if canCarryRegistered}
        <button onclick={carryRegistered}>Registered</button>
    {/if}
</carry-persona>
