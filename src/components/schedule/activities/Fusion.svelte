<script>
    import { page } from "$app/state";

    import Compendium from "./Compendium.svelte";

    let { activity } = $props();

    const { timeline, game } = page.data;
    const { compendium } = game;

    const gathered = $derived(
        timeline.personasLineBefore(activity)?.personas ?? []
    );

    const canRegister = (persona) =>
        compendium.has(persona) || compendium.canFuse(persona);

    const recipesFor = (persona) =>
        compendium.suggestedRecipesFor(persona, gathered);
</script>

<Compendium {activity} {canRegister} {recipesFor} />
