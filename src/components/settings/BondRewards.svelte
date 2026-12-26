<script>
    let { game } = $props();
</script>

<bond-rewards>
    <header>Social Bonds</header>

    <label>
        Show rank 10 rewards

        <input
            type="checkbox"
            role="switch"
            bind:checked={game.settings.shouldShowBondRewards}
        />
    </label>
</bond-rewards>
