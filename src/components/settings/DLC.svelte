<script>
    let { packs, ownedDLC } = $props();

    function switchPack(event, pack) {
        event.currentTarget.checked
            ? ownedDLC.add(pack)
            : ownedDLC.remove(pack);
    }
</script>

<dlc-packs>
    <header>Owned DLC packs</header>

    <label>
        All Owned

        <input
            type="checkbox"
            role="switch"
            bind:checked={ownedDLC.hasAll}
        />
    </label>

    {#if !ownedDLC.hasAll}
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
    {/if}
</dlc-packs>
