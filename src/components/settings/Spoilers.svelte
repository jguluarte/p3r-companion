<script>
    let { game } = $props();
</script>

<spoilers>
    <header>Spoilers</header>

    <label>
        Show all

        <input
            type="checkbox"
            role="switch"
            bind:checked={game.settings.shouldShowAll}
        />
    </label>

    <label>
        Show all Personas

        <input
            type="checkbox"
            role="switch"
            disabled={game.settings.shouldShowAll}
            bind:checked={game.settings.shouldShowAllPersonas}
        />
    </label>

    <label>
        Show all Social Bonds

        <input
            type="checkbox"
            role="switch"
            disabled={game.settings.shouldShowAll}
            bind:checked={game.settings.shouldShowAllSocial}
        />
    </label>
</spoilers>
