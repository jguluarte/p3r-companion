<script>
    import { page } from "$app/state";
    import { getContext } from "svelte";

    import Persona from "./Persona.svelte";
    import GenericActivity from "./Generic.svelte";
    import {
        CompletedFilter,
        collapse,
        reorder,
    } from "../completed-filter.svelte.js";

    let {
        activity,
        canRegister = () => true,
        recentlyAcquiredPersona,
    } = $props();

    const { compendium } = page.data.game;
    const completedFilter = getContext(CompletedFilter.key);
    const { delayHiding, isDelayed, shouldShowCompleted } = completedFilter;

    let acquired = $state.raw([]);

    // Objects here really need to be backed by the compendium
    const byName = (p) => page.data.personas.get(p);

    const inCompendium = (persona) => compendium.has(persona);
    const isAcquired = (persona) => acquired.includes(persona);
    const acquiredLast = (a, b) => isAcquired(a) - isAcquired(b);

    const shouldShow = (persona) =>
        !isAcquired(persona) || shouldShowCompleted(activity);

    const personas = $derived(
        activity.personas.map(byName).filter(shouldShow).toSorted(acquiredLast)
    );

    $effect.pre(() => {
        if (isDelayed(activity)) return;

        acquired = activity.personas.map(byName).filter(inCompendium);
    });

    const onchange = () => delayHiding(activity);
</script>


<GenericActivity {activity} disabled>
    <personas {onchange}>
        {#each personas as persona (persona.name)}
            <persona
                data-arcana={persona.arcana}
                animate:reorder
                out:collapse
            >
                <Persona
                    {persona}
                    canRegister={canRegister(persona)}
                    {recentlyAcquiredPersona}
                />
            </persona>
        {/each}
    </personas>
</GenericActivity>
