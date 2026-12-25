<script>
    import { page } from "$app/state";

    let { ownedDLC } = $props();

    function switchPack(event, pack) {
        event.currentTarget.checked
            ? ownedDLC.add(pack.id)
            : ownedDLC.remove(pack.id);
    }
</script>

<dlc-packs>
    <header>Owned DLC packs</header>

    {#each page.data.dlcPacks.values() as pack (pack.id)}
        <label>
            {pack.name}

            <input
                type="checkbox"
                role="switch"
                checked={ownedDLC.has(pack.id)}
                onchange={(event) => switchPack(event, pack)}
            />
        </label>
    {/each}
</dlc-packs>
