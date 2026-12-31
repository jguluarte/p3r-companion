<script>
    import { MAX_STAT } from "@constants";

    import Stats from "../Stats.svelte";
    import Value from "./Value.svelte";

    let { persona, copy } = $props();
</script>

<Stats persona={copy}>
    {#snippet editable(stat, value)}
        <Value
            label={stat}
            {value}
            min={persona.stats.get(stat)}
            max={MAX_STAT}
            onchange={(changed) => copy.stats.set(stat, changed)}
        />
    {/snippet}
</Stats>
