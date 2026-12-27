<script>
    let { steps } = $props();
</script>

<steps>
    {#each steps as step (step)}
        <step>
            <label>
                <input type="checkbox" />

                <text>{step}</text>
            </label>
        </step>
    {/each}
</steps>
