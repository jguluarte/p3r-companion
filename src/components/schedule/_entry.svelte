<script>
    import { getContext } from "svelte";

    import { Game } from "@js/game.svelte.js";

    let { schedule, color, children, below } = $props();

    const game = getContext(Game);

    const forced = $derived(schedule.isForced);
    const checked = $derived(game.isCheckedOff(schedule));

    function onchange() {
        const change = checked ? game.uncheck : game.checkOff;

        change(schedule);
    }
</script>

<entry class:forced data-kind={schedule.kind} style:--color={color}>
    <label>
        <input type="checkbox" {checked} {onchange} />

        <text>
            {#if forced}<story>Story</story>{/if}
            {@render children()}
        </text>
    </label>

    {@render below?.()}
</entry>
