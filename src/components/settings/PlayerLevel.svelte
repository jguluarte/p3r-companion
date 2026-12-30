<script>
    import { MAX_LEVEL } from "@constants";

    let { player } = $props();

    function saveLevel({ target }) {
        if (!target.reportValidity()) return;

        player.level = target.valueAsNumber;
    }
</script>

<player-level>
    <header>Personas</header>

    <label>
        Your level

        <input
            required
            type="number"
            inputmode="numeric"
            min="1"
            max={MAX_LEVEL}
            value={player.level}
            onchange={saveLevel}
        />
    </label>
</player-level>
