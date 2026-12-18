<script>
    import CheckOff from "./_checkOff.svelte";

    let { schedule } = $props();
</script>

{#snippet personaCheckOff(persona)}
    <label data-arcana={persona.arcana.name}>
        <input type="checkbox" />
        <text>{persona.name}</text>
    </label>
{/snippet}

<persona-goal>
    <CheckOff {schedule} />

    <personas>
        {#each schedule.personas as persona}
            {@render personaCheckOff(persona)}
        {/each}
    </personas>

    <fusions>
        <header>Fuse:</header>

        {#each schedule.fuse as persona}
            {@render personaCheckOff(persona)}
        {/each}
    </fusions>
</persona-goal>
