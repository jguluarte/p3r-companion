<script>
    import OnOffSetting from "./OnOffSetting.svelte";

    let { game } = $props();
</script>

<completed-activities>
    <header>Schedule</header>

    <OnOffSetting bind:checked={game.settings.shouldShowCompleted}>
        Show completed activities
    </OnOffSetting>
</completed-activities>
