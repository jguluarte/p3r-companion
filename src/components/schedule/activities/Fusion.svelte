<script>
    import { page } from "$app/state";
    import { getContext } from "svelte";

    import Tags from "./Tags.svelte";
    import Persona from "./Persona.svelte";
    import { CompletedFilter, leave } from "../completed-filter.svelte.js";

    let { activity } = $props();

    const completedFilter = getContext(CompletedFilter.key);
    const { delayHiding, shouldShowCompleted } = completedFilter;

    const byName = (p) => page.data.personas.get(p);

    const personas = $derived(activity.personas.map( byName ));

    const onchange = () => delayHiding(activity);
</script>


<activity
    data-type={activity.type}
    class:show-acquired={shouldShowCompleted(activity)}
    out:leave
    {onchange}
>
    {#each personas as persona (persona.name)}
        <Persona {persona}>
            <Tags tags={activity.tags} />
        </Persona>
    {/each}
</activity>
