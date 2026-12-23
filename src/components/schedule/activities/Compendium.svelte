<script>
    import { page } from "$app/state";

    import Persona from "./Persona.svelte";
    import GenericActivity from "./Generic.svelte";

    let { activity } = $props();

    const { game } = page.data;

    let isShowingDone = $state(false);

    const personas = $derived(
        activity.personas.map((name) => game.persona(name)) );

    const done = $derived(personas.filter((p) => game.compendium.has(p)));
</script>

<GenericActivity {activity}>
    {#if done.length || isShowingDone}
        <button
            aria-expanded={isShowingDone}
            onclick={() => isShowingDone = !isShowingDone}
        >
            {#if isShowingDone}
                Hide done
            {:else}
                Show done: {done.length}
                {done.length === 1 ? "Persona" : "Personas"}
            {/if}
        </button>
    {/if}

    <personas class:showing-done={isShowingDone}>
        {#each personas as persona (persona.name)}
            <Persona {persona} />
        {/each}
    </personas>
</GenericActivity>
