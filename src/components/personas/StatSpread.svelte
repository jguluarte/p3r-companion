<script>
    let { persona } = $props();

    const best = $derived(Math.max(...persona.stats.values()));
    const scale = $derived(Math.ceil(best / 10) * 10);

    const tens = $derived(
        Array.from({ length: scale / 10 - 1 }, (_, i) => (i + 1) * 10)
    );
</script>

<stat-spread>
    {#each persona.stats as [stat, value] (stat)}
        {@const label = `${stat}: ${value}`}

        <attribute class:best={value === best} aria-label={label} role="img">
            <name>{stat}</name>

            <svg viewBox="0 -1 {scale} 2" preserveAspectRatio="none">
                <line class="scale" x2={scale} />
                <line class="stat" x2={value} />

                {#each tens as ten (ten)}
                    <line class="ten" x1={ten} x2={ten} y1="-1" y2="1" />
                {/each}
            </svg>

            <value>{value}</value>
        </attribute>
    {/each}
</stat-spread>
