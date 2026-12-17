<script>
    let { date, timeOfDay, onclick } = $props();
</script>

<button
    type="button"
    class="game-state"
    aria-label="Go to where you are now"
    {onclick}
>
    <b>{date}</b> ~ <time-of-day>{timeOfDay}</time-of-day>
</button>
