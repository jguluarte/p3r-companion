<script>
    import { page } from "$app/state";

    import Persona from "./Persona.svelte";

    let { persona } = $props();

    const { personas } = page.data;
</script>

<intro>To fuse, you need the following:</intro>

<special-recipe>
    {#each persona.recipe as name (name)}
        <Persona persona={personas.get(name)} />
    {/each}
</special-recipe>
