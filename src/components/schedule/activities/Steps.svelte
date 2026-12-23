<script>
    let { activity } = $props();
</script>

<sequence>
    {#if activity.text}
        <header>{activity.text}</header>
    {/if}

    {#each activity.steps as step}
        <step>{step}</step>
    {/each}
</sequence>
