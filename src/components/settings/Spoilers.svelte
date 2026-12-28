<script>
    import ToggleSetting from "./ToggleSetting.svelte";

    let { spoilers, hasSocialBond, hasEveryDLC } = $props();
</script>

<spoilers>
    <header>Spoilers</header>

    <ToggleSetting bind:checked={spoilers.shouldShowAll}>
        Show all
    </ToggleSetting>

    <ToggleSetting
        disabled={spoilers.shouldShowAll}
        bind:checked={spoilers.shouldShowAllPersonas}
    >
        Show all Personas
    </ToggleSetting>

    <ToggleSetting
        disabled={spoilers.shouldShowAll}
        bind:checked={spoilers.shouldShowAllSocial}
    >
        Show all Social Bonds
    </ToggleSetting>

    <ToggleSetting
        disabled={spoilers.shouldShowAll || !hasSocialBond}
        bind:checked={spoilers.shouldShowBondRewards}
    >
        Show rank 10 Social Bond rewards
    </ToggleSetting>

    {#if !hasEveryDLC}
        <dlc-personas>
            <ToggleSetting bind:checked={spoilers.shouldShowDLCPersonas}>
                Show DLC Personas
            </ToggleSetting>
        </dlc-personas>
    {/if}
</spoilers>
