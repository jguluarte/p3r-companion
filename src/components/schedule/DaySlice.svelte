<script>
    import { TIME_OF_DAY_TEXT } from "@components/time-of-day.js";

    let { timeOfDay, isNow, children } = $props();
    const header = $derived( TIME_OF_DAY_TEXT[timeOfDay] );
</script>

<time-of-day data-time={timeOfDay} aria-current={isNow ? "time" : undefined}>
    <header>{header}</header>

    <activities>
        {@render children?.()}
    </activities>
</time-of-day>
