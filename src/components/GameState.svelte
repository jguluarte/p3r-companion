<script>
    import { LOCALE, MONTH_DAY } from "@constants";
    import { TIME_OF_DAY_TEXT } from "@components/time-of-day.js";

    let { game, onclick } = $props();

    const dateText = $derived(game.date.toLocaleDateString(LOCALE, MONTH_DAY));
    const timeOfDayText = $derived(TIME_OF_DAY_TEXT[game.timeOfDay]);
</script>

<button class="game-state" aria-label="Go to your timeline" {onclick}>
    <date>{dateText}</date>
    <time-of-day data-time={game.timeOfDay}>{timeOfDayText}</time-of-day>
</button>
