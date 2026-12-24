<script>
    import Stats from "./Stats.svelte";
    import Skills from "./Skills.svelte";
    import Fusions from "./Fusions.svelte";
    import Compendium from "./Compendium.svelte";
    import ElementalAffinities from "./ElementalAffinities.svelte";

    let { persona } = $props();

    const id = $props.id();

    let isFusionSelected = $state(false);

    const selectBattle = () => isFusionSelected = false;
    const selectFusion = () => isFusionSelected = true;
</script>

<persona class="one-screen" data-arcana={persona.arcana.name}>
    <header>
        <name>{persona.name}</name>
        <arcana>{persona.arcana.name}</arcana>
        <level>Lvl <value>{persona.level}</value></level>

        <tabs role="tablist" aria-label="Panels">
            <button
                role="tab"
                aria-selected={!isFusionSelected}
                aria-controls="{id}-battle"
                onclick={selectBattle}
            >
                Battle
            </button>

            <button
                role="tab"
                aria-selected={isFusionSelected}
                aria-controls="{id}-fusion"
                onclick={selectFusion}
            >
                Fusion
            </button>
        </tabs>

        <registered>
            <label><Compendium {persona} /> Registered</label>
        </registered>
    </header>

    <battle id="{id}-battle" role="tabpanel" hidden={isFusionSelected}>
        <ElementalAffinities {persona} />
        <Stats {persona} />
        <Skills {persona} />
    </battle>

    <Fusions id="{id}-fusion" {persona} hidden={!isFusionSelected} />
</persona>
