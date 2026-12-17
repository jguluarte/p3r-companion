<script>
    let { game, onclick } = $props();

    const monthAndDay = { month: "numeric", day: "numeric" };
    const date = $derived(game.date.toLocaleDateString("en-US", monthAndDay));
</script>

<button class="game-state" aria-label="Go to your timeline" {onclick}>
    <b>{date}</b> ~ <time-of-day>{game.timeOfDay}</time-of-day>
</button>
