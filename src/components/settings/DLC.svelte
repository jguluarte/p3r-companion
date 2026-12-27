<script>
    let { allDLC, ownedDLC } = $props();

    function switchDLC(event, dlc) {
        event.currentTarget.checked
            ? ownedDLC.add(dlc)
            : ownedDLC.remove(dlc);
    }
</script>

<dlc>
    <header>Owned DLC</header>

    <label>
        All Owned

        <input
            type="checkbox"
            role="switch"
            bind:checked={ownedDLC.hasAll}
        />
    </label>

    {#if !ownedDLC.hasAll}
        {#each allDLC as dlc (dlc.id)}
            <label>
                {dlc.name}

                <input
                    type="checkbox"
                    role="switch"
                    checked={ownedDLC.has(dlc)}
                    onchange={(event) => switchDLC(event, dlc)}
                />
            </label>
        {/each}
    {/if}
</dlc>
