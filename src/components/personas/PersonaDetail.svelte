<script>
    import Stats from "./Stats.svelte";

    let { persona } = $props();
</script>

<persona data-arcana={persona.arcana.name}>
    <header>
        <name>{persona.name}</name>
        <arcana>{persona.arcana.name}</arcana>
        <level>Lvl <value>{persona.level}</value></level>
    </header>

    <Stats {persona} />
</persona>
