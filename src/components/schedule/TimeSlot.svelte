<script>
    import { leave } from "./completed-filter.svelte.js";
    import { TIME_OF_DAY_TEXT } from "@components/time-of-day.js";

    let { timeOfDay, children } = $props();
    const timeOfDayText = $derived(TIME_OF_DAY_TEXT[timeOfDay]);
</script>

<time-slot out:leave>
    <time-of-day data-time={timeOfDay}>{timeOfDayText}</time-of-day>

    <activities>
        {@render children?.()}
    </activities>
</time-slot>
