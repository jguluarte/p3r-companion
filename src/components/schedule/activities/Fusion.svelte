<script>
    import { page } from "$app/state";

    import Compendium from "./Compendium.svelte";

    let { activity } = $props();

    const { compendium } = page.data.game;

    const canRegister = (persona) =>
        compendium.has(persona) || compendium.hasIngredientsFor(persona);
</script>

<Compendium {activity} {canRegister} />
