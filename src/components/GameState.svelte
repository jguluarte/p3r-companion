<script>
    import { LOCALE, MONTH_DAY } from "@constants";

    let { game, onclick } = $props();

    const dateText = $derived(game.date.toLocaleDateString(LOCALE, MONTH_DAY));
</script>

<button class="game-state" aria-label="Go to your timeline" {onclick}>
    <b>{dateText}</b> ~ <time-of-day>{game.timeOfDay}</time-of-day>
</button>
