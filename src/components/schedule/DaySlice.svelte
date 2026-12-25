<script>
    import { page } from "$app/state";
    import { TIME_OF_DAY_TEXT } from "@components/time-of-day.js";

    let { timeOfDay, isToday, children } = $props();

    const { game } = page.data;

    const header = $derived( TIME_OF_DAY_TEXT[timeOfDay] );
    const isNow = $derived(isToday && game.timeOfDay === timeOfDay);
</script>

<time-of-day data-time={timeOfDay} class:now={isNow}>
    <header>{header}</header>

    <activities>
        {@render children?.()}
    </activities>
</time-of-day>
