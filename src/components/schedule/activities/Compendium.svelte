<script>
    import { page } from "$app/state";
    import { getContext } from "svelte";

    import Persona from "./Persona.svelte";
    import GenericActivity from "./Generic.svelte";
    import { CompletedFilter } from "../completed-filter.svelte.js";

    let {
        activity,
        canRegister = () => true,
        recentlyAcquiredPersona,
    } = $props();

    const completedFilter = getContext(CompletedFilter.key);
    const { delayHiding, shouldShowCompleted } = completedFilter;

    // Objects here really need to be backed by the compendium
    const byName = (p) => page.data.personas.get(p);

    const personas = $derived(activity.personas.map( byName ));

    const onchange = () => delayHiding(activity);
</script>


<GenericActivity {activity} disabled>
    <personas
        class={[shouldShowCompleted(activity) && "show-acquired"]}
        {onchange}
    >
        {#each personas as persona (persona.name)}
            <Persona
                {persona}
                canRegister={canRegister(persona)}
                {recentlyAcquiredPersona}
            />
        {/each}
    </personas>
</GenericActivity>
