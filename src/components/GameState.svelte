<script>
    import { LOCALE, MONTH_DAY } from "@constants";
    import TimeOfDay from "@components/TimeOfDay.svelte";

    let { game, onclick } = $props();

    const dateText = $derived(game.date.toLocaleDateString(LOCALE, MONTH_DAY));
</script>

<button class="game-state" aria-label="Go to your timeline" {onclick}>
    <date>{dateText}</date>
    <TimeOfDay time={game.timeOfDay} />
</button>
