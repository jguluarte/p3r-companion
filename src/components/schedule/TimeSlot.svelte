<script>
    import { collapse } from "./completed-filter.svelte.js";
    import { TIME_OF_DAY_TEXT } from "@components/time-of-day.js";

    let { timeOfDay, control, children } = $props();
    const timeOfDayText = $derived(TIME_OF_DAY_TEXT[timeOfDay]);
</script>

<time-slot out:collapse>
    <header>
        <time-of-day data-time={timeOfDay}>{timeOfDayText}</time-of-day>
        {@render control?.()}
    </header>

    <activities>
        {@render children?.()}
    </activities>
</time-slot>
