<script>
    import PersonaLink from "@components/personas/PersonaLink.svelte";

    let { persona } = $props();
</script>

<persona data-arcana={persona.arcana.name}>
    <label>
        <input type="checkbox" />

        <text>
            <PersonaLink {persona} />
            <level>Lv {persona.level}</level>
        </text>
    </label>
</persona>
