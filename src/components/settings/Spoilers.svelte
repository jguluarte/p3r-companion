<script>
    let { spoilers, hasSocialBond, hasEveryDLC } = $props();
</script>

<spoilers>
    <header>Spoilers</header>

    <label>
        Show all

        <input
            type="checkbox"
            role="switch"
            bind:checked={spoilers.shouldShowAll}
        />
    </label>

    <label>
        Show all Personas

        <input
            type="checkbox"
            role="switch"
            disabled={spoilers.shouldShowAll}
            bind:checked={spoilers.shouldShowAllPersonas}
        />
    </label>

    <label>
        Show all Social Bonds

        <input
            type="checkbox"
            role="switch"
            disabled={spoilers.shouldShowAll}
            bind:checked={spoilers.shouldShowAllSocial}
        />
    </label>

    <label>
        Show rank 10 Social Bond rewards

        <input
            type="checkbox"
            role="switch"
            disabled={spoilers.shouldShowAll || !hasSocialBond}
            bind:checked={spoilers.shouldShowBondRewards}
        />
    </label>

    {#if !hasEveryDLC}
        <dlc-personas>
            <label>
                Show DLC Personas

                <input
                    type="checkbox"
                    role="switch"
                    bind:checked={spoilers.shouldShowDLCPersonas}
                />
            </label>
        </dlc-personas>
    {/if}
</spoilers>
