<script>
    let { persona } = $props();
</script>

<heading>
    <hgroup>
        <h2>{persona.name}</h2>

        <p>
            <arcana>{persona.arcana.name}</arcana>
            <level>Lv <b>{persona.level}</b></level>

            {#if persona.isDLC}
                <tag class="dlc">DLC</tag>
            {:else if persona.isSpecial}
                <tag>Special</tag>
            {/if}
        </p>
    </hgroup>

    {#if persona.heartItem}
        <dl>
            <dt>Heart item</dt>
            <dd>{persona.heartItem}</dd>
        </dl>
    {/if}
</heading>
