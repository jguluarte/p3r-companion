<script>
    import { collapse } from "./completed-filter.svelte.js";
    import TimeOfDay from "@components/TimeOfDay.svelte";

    let { timeOfDay, control, children } = $props();
</script>

<time-slot out:collapse>
    <header>
        <TimeOfDay time={timeOfDay} />
        {@render control?.()}
    </header>

    <activities>
        {@render children?.()}
    </activities>
</time-slot>
