<script module>
    export { sequence };
</script>

<script>
    let { activity } = $props();
</script>

{#snippet sequence(text, steps)}
    <sequence>
        {#if text}
            <header>{text}</header>
        {/if}

        {#each steps as step}
            <step>{step}</step>
        {/each}
    </sequence>
{/snippet}

{@render sequence(activity.text, activity.steps)}
