<script>
    import { MAX_STAT } from "@constants";

    import Stats from "../Stats.svelte";
    import Value from "./Value.svelte";

    let { persona, copy, onchange, children } = $props();

    function setStat(stat, value) {
        copy.stats.set(stat, value);
        onchange();
    }
</script>

<Stats persona={copy} {children}>
    {#snippet editable(stat, value)}
        <Value
            label={stat}
            {value}
            min={persona.stats.get(stat)}
            max={MAX_STAT}
            onchange={(changed) => setStat(stat, changed)}
        />
    {/snippet}
</Stats>
