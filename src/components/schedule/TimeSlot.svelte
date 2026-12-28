<script>
    import TimeOfDay from "@components/TimeOfDay.svelte";
    import { collapse } from "./completed-filter.svelte.js";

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
