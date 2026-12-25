<script>
    import { page } from "$app/state";

    import Persona from "./Persona.svelte";
    import GenericActivity from "./Generic.svelte";

    let { activity } = $props();

    const { game } = page.data;

    let showAcquired = $state(false);
    const onclick = () => showAcquired = !showAcquired;

    // Objects here really need to be backed by the compendium
    const fromPageData = (p) => page.data.personas.get(p);
    const inCompendium = (p) => game.compendium.has(p);

    const personas = $derived(activity.personas.map( fromPageData ));
    const count    = $derived(personas.filter( inCompendium ).length);

    const buttonText = $derived(
        showAcquired ? "Hide completed"
                     : `Show completed (${count})`
    );
</script>


<GenericActivity {activity}>

    {#if count}
        <button aria-expanded={showAcquired} {onclick}>{buttonText}</button>
    {/if}

    <personas class:show-acquired={showAcquired}>
        {#each personas as persona (persona.name)}
            <Persona {persona} />
        {/each}
    </personas>
</GenericActivity>
