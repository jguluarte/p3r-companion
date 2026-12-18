<script>
    import { FUSION } from "@constants";

    import ElementalAffinities from "./ElementalAffinities.svelte";

    let { persona } = $props();
</script>

<persona data-arcana={persona.arcana.name}>
    <arcana>{persona.arcana.name}</arcana>
    <name>{persona.name}</name>
    <level>{persona.level}</level>
    <ElementalAffinities {persona} />

    <tags>
        {#if persona.isDLC}<dlc>DLC</dlc>{/if}
        {#if persona.fusionType === FUSION.SPECIAL}<special>Special</special>{/if}
    </tags>
</persona>
