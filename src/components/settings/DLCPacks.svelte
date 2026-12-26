<script>
    let { packs, ownedDLC, settings } = $props();

    const isUnowned = (pack) => !ownedDLC.has(pack);

    function switchPack(event, pack) {
        event.currentTarget.checked
            ? ownedDLC.add(pack)
            : ownedDLC.remove(pack);
    }
</script>

<dlc-packs>
    <header>Owned DLC packs</header>

    {#each packs as pack (pack.id)}
        <label>
            {pack.name}

            <input
                type="checkbox"
                role="switch"
                checked={ownedDLC.has(pack)}
                onchange={(event) => switchPack(event, pack)}
            />
        </label>
    {/each}

    {#if packs.some(isUnowned)}
        <label>
            Show DLC Personas

            <input
                type="checkbox"
                role="switch"
                bind:checked={settings.shouldShowDLCPersonas}
            />
        </label>
    {/if}
</dlc-packs>
