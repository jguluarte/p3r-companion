<script>
    let { spoilers } = $props();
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
</spoilers>
