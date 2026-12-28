<script>
    import ToggleSetting from "./ToggleSetting.svelte";

    let { allDLC, ownedDLC } = $props();

    function switchDLC(event, dlc) {
        event.currentTarget.checked
            ? ownedDLC.add(dlc)
            : ownedDLC.remove(dlc);
    }
</script>

<dlc>
    <header>Owned DLC</header>

    <ToggleSetting bind:checked={ownedDLC.hasAll}>All Owned</ToggleSetting>

    {#if !ownedDLC.hasAll}
        {#each allDLC as dlc (dlc.id)}
            <ToggleSetting
                checked={ownedDLC.has(dlc)}
                onchange={(event) => switchDLC(event, dlc)}
            >
                {dlc.name}
            </ToggleSetting>
        {/each}
    {/if}
</dlc>
