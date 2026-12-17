<script>
    let { date, timeOfDay, onclick } = $props();
</script>

<button type="button" aria-label="Go to where you are now" {onclick}>
    <b>{date}</b> ~ <span class="time-of-day">{timeOfDay}</span>
</button>
