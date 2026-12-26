<script>
    import { page } from "$app/state";

    import Compendium from "./Compendium.svelte";

    let { activity } = $props();

    const { game, normalFusion } = page.data;
    const { compendium } = game;

    function canRegister(persona) {
        const isRegistered = compendium.has(persona);

        return isRegistered || normalFusion.canFuse(persona, compendium);
    }
</script>

<Compendium {activity} {canRegister} />
