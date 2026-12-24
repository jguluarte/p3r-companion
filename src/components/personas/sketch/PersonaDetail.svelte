<script>
    import Stats from "../Stats.svelte";
    import Compendium from "../Compendium.svelte";
    import ElementalAffinities from "../ElementalAffinities.svelte";

    import Skills from "./Skills.svelte";
    import Fusions from "./Fusions.svelte";

    let { persona, stamps } = $props();
</script>

<persona
    class="sketch"
    data-arcana={persona.arcana.name}
    data-stamps={stamps}
>
    <header>
        <name>{persona.name}</name>
        <arcana>{persona.arcana.name}</arcana>
        <level>Lvl <value>{persona.level}</value></level>

        <registered>
            <label><Compendium {persona} /> Registered</label>
        </registered>
    </header>

    <affinities>
        <title>Affinities</title>
        <ElementalAffinities {persona} />
    </affinities>

    <Stats {persona} />
    <Skills {persona} />
    <Fusions {persona} />
</persona>
