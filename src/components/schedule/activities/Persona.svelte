<script>
    import { page } from "$app/state";

    import PersonaLink from "@components/personas/PersonaLink.svelte";
    import Compendium from "@components/personas/Compendium.svelte";

    let { persona } = $props();

    const { compendium } = page.data.game;

    // svelte-ignore state_referenced_locally
    let isAcquired = $state(compendium.has(persona));

    const onchange = () => isAcquired = false;

    function acquire(event) {
        if (event.target === event.currentTarget) isAcquired = true;
    }
</script>

<persona
    data-arcana={persona.arcana.name}
    class:acquired={isAcquired}
    {onchange}
    ontransitionend={acquire}
>
    <label>
        <Compendium {persona} />

        <text>
            <PersonaLink {persona} />
            <level>Lv {persona.level}</level>
        </text>
    </label>
</persona>
