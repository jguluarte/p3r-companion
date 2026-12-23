<script>
    import GenericActivity from "./Generic.svelte";

    let { activity } = $props();
</script>

{#each activity.lines as line}
    <GenericActivity activity={line} />
{/each}
