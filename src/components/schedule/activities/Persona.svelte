<script>
    import PersonaLink from "@components/personas/PersonaLink.svelte";
    import Registered from "@components/personas/Registered.svelte";

    let { persona } = $props();
</script>

<persona data-arcana={persona.arcana.name}>
    <label>
        <Registered {persona} />

        <text>
            <PersonaLink {persona} />
            <level>Lv {persona.level}</level>
        </text>
    </label>
</persona>
