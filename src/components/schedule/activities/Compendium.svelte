<script>
    import { page } from "$app/state";

    import Persona from "./Persona.svelte";
    import GenericActivity from "./Generic.svelte";

    let { activity } = $props();
</script>

<GenericActivity {activity}>
    <personas>
        {#each activity.personas as name}
            <Persona persona={page.data.game.persona(name)} />
        {/each}
    </personas>
</GenericActivity>
