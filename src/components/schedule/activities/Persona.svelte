<script>
    import PersonaLink from "@components/personas/PersonaLink.svelte";
    import Compendium from "@components/personas/Compendium.svelte";

    let { persona, onchange } = $props();
</script>

<persona data-arcana={persona.arcana.name} {onchange}>
    <label>
        <Compendium {persona} />

        <text>
            <PersonaLink {persona} />
            <level>Lv {persona.level}</level>
        </text>
    </label>
</persona>
