<script module>
    export const HOLD_MS = 2000;
</script>

<script>
    import { page } from "$app/state";
    import { SvelteMap } from "svelte/reactivity";

    import Persona from "./Persona.svelte";
    import GenericActivity from "./Generic.svelte";

    let { activity } = $props();

    const { game } = page.data;

    const holds = new SvelteMap();

    let isShowingDone = $state(false);

    const personas = $derived(
        activity.personas.map((name) => game.persona(name)) );

    const folded = $derived(personas.filter(isFolded));

    const shown = $derived(
        isShowingDone ? personas : personas.filter((p) => !isFolded(p)) );

    const foldedCount = $derived(
        `${folded.length} ${folded.length === 1 ? "Persona" : "Personas"}` );

    function isFolded(persona) {
        return game.compendium.has(persona) && !holds.has(persona);
    }

    function hold(persona) {
        clearTimeout(holds.get(persona));

        holds.set(persona, setTimeout(() => holds.delete(persona), HOLD_MS));
    }

    const toggleDone = () => isShowingDone = !isShowingDone;
</script>

<GenericActivity {activity}>
    {#if folded.length}
        <button aria-expanded={isShowingDone} onclick={toggleDone}>
            {isShowingDone ? "Hide done" : `Show done: ${foldedCount}`}
        </button>
    {/if}

    <personas>
        {#each shown as persona (persona.name)}
            <Persona {persona} onchange={() => hold(persona)} />
        {/each}
    </personas>
</GenericActivity>
