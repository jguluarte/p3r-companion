<script>
    let { activity } = $props();
</script>

{#if activity.personas}
    <personas>
        {#each activity.personas as persona}
            <name>{persona}</name>
        {/each}
    </personas>
{/if}

{#if activity.fusions}
    <fusions>
        <header>Fuse:</header>

        {#each activity.fusions as persona}
            <name>{persona}</name>
        {/each}
    </fusions>
{/if}
