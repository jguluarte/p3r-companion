<script>
    import { page } from "$app/state";

    import PersonaLink from "@components/personas/PersonaLink.svelte";
    import Compendium from "@components/personas/Compendium.svelte";

    let { persona } = $props();

    const { compendium } = page.data.game;

    // svelte-ignore state_referenced_locally
    let isFolded = $state(compendium.has(persona));

    const unfold = () => isFolded = false;

    function fold(event) {
        if (event.target === event.currentTarget) isFolded = true;
    }
</script>

<persona
    data-arcana={persona.arcana.name}
    class:folded={isFolded}
    onchange={unfold}
    ontransitionend={fold}
>
    <label>
        <Compendium {persona} />

        <text>
            <PersonaLink {persona} />
            <level>Lv {persona.level}</level>
        </text>
    </label>
</persona>
