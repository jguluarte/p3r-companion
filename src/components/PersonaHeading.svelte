<script>
    let { persona, compendiumView = $bindable(false) } = $props();

    const onclick = () => (compendiumView = !compendiumView);
</script>

<heading>
    <button
        aria-label="Compendium view"
        aria-pressed={compendiumView}
        {onclick}
    >
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path class="cover" d="M5 5a2 2 0 0 1 2-2h12v15H7a2 2 0 0 0-2 2z" />
            <path d="M5 20a1.5 1.5 0 0 0 1.5 1.5H19V18" />
            <path class="lines" d="M9 7.5h6M9 11h4" />
        </svg>
    </button>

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

            {#if compendiumView}
                <tag class="compendium">Compendium</tag>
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
