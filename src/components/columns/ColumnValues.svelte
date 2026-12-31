<script>
    let { filter, values, label } = $props();
</script>

<values>
    {#each values as value (value)}
        <label>
            <input
                type="checkbox"
                checked={filter.chosen.has(value)}
                onchange={() => filter.toggle(value)}
            />
            {@render label(value)}
        </label>
    {:else}
        <none>None</none>
    {/each}
</values>
