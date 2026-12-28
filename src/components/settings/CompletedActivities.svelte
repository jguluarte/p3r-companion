<script>
    import ToggleSetting from "./ToggleSetting.svelte";

    let { game } = $props();
</script>

<completed-activities>
    <header>Schedule</header>

    <ToggleSetting bind:checked={game.settings.shouldShowCompleted}>
        Show completed activities
    </ToggleSetting>
</completed-activities>
