<script>
    let { game } = $props();
</script>

<completed-activities>
    <header>Schedule</header>

    <label>
        Show completed activities

        <input
            type="checkbox"
            role="switch"
            bind:checked={game.shouldShowCompleted}
        />
    </label>
</completed-activities>
