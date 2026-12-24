<script>
    import Stats from "./Stats.svelte";
    import Skills from "./Skills.svelte";
    import Fusions from "./Fusions.svelte";
    import Compendium from "./Compendium.svelte";
    import ElementalAffinities from "./ElementalAffinities.svelte";

    let { persona } = $props();
</script>

<persona class="one-screen" data-arcana={persona.arcana.name}>
    <header>
        <name>{persona.name}</name>
        <arcana>{persona.arcana.name}</arcana>
        <level>Lvl <value>{persona.level}</value></level>

        <registered>
            <label><Compendium {persona} /> Registered</label>
        </registered>
    </header>

    <nav aria-label="Panels">
        <tab>
            <label>
                <input type="radio" name="panels" value="battle" checked />
                Battle
            </label>
        </tab>

        <tab>
            <label>
                <input type="radio" name="panels" value="fusions" />
                Fusions
            </label>
        </tab>
    </nav>

    <ElementalAffinities {persona} />
    <Skills {persona} />
    <Stats {persona} />
    <Fusions {persona} />
</persona>
