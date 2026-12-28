<script>
    import OnOffSetting from "./OnOffSetting.svelte";

    let { spoilers, hasSocialBond, hasEveryDLC } = $props();
</script>

<spoilers>
    <header>Spoilers</header>

    <OnOffSetting bind:checked={spoilers.shouldShowAll}>
        Show all
    </OnOffSetting>

    <OnOffSetting
        disabled={spoilers.shouldShowAll}
        bind:checked={spoilers.shouldShowAllPersonas}
    >
        Show all Personas
    </OnOffSetting>

    <OnOffSetting
        disabled={spoilers.shouldShowAll}
        bind:checked={spoilers.shouldShowAllSocial}
    >
        Show all Social Bonds
    </OnOffSetting>

    <OnOffSetting
        disabled={spoilers.shouldShowAll || !hasSocialBond}
        bind:checked={spoilers.shouldShowBondRewards}
    >
        Show rank 10 Social Bond rewards
    </OnOffSetting>

    {#if !hasEveryDLC}
        <dlc-personas>
            <OnOffSetting bind:checked={spoilers.shouldShowDLCPersonas}>
                Show DLC Personas
            </OnOffSetting>
        </dlc-personas>
    {/if}
</spoilers>
