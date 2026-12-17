<script>
    import Entry from "@components/schedule/_entry.svelte";

    let { schedule } = $props();
</script>

<Entry {schedule}>
    <tag>{schedule.kind}</tag>
    {schedule.text}

    {#snippet below()}
        <personas>
            {#each schedule.personas as persona}
                <label style:--arcana-color={persona.arcana.color}>
                    <input type="checkbox" />

                    <text>
                        <name>{persona.name}</name>
                        <small>Lv {persona.level}</small>
                    </text>
                </label>
            {/each}
        </personas>
    {/snippet}
</Entry>
