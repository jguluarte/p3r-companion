<script>
    import OnOffSetting from "./OnOffSetting.svelte";

    let { allDLC, ownedDLC } = $props();

    function switchDLC(event, dlc) {
        event.currentTarget.checked
            ? ownedDLC.add(dlc)
            : ownedDLC.remove(dlc);
    }
</script>

<dlc>
    <header>Owned DLC</header>

    <OnOffSetting bind:checked={ownedDLC.hasAll}>All Owned</OnOffSetting>

    {#if !ownedDLC.hasAll}
        {#each allDLC as dlc (dlc.id)}
            <OnOffSetting
                checked={ownedDLC.has(dlc)}
                onchange={(event) => switchDLC(event, dlc)}
            >
                {dlc.name}
            </OnOffSetting>
        {/each}
    {/if}
</dlc>
