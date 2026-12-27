<script>
    import { leave } from "./completed-filter.svelte.js";
    import { TIME_OF_DAY_TEXT } from "@components/time-of-day.js";

    let { timeOfDay, children } = $props();
    const header = $derived( TIME_OF_DAY_TEXT[timeOfDay] );
</script>

<time-of-day data-time={timeOfDay} out:leave>
    <header>{header}</header>

    <activities>
        {@render children?.()}
    </activities>
</time-of-day>
