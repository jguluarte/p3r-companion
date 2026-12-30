<script>
    import { MAX_LEVEL } from "@constants";

    let { settings } = $props();

    function saveLevel({ target }) {
        if (!target.reportValidity()) return;

        settings.playerLevel = target.value ? target.valueAsNumber : null;
    }
</script>

<player-level>
    <header>Personas</header>

    <label>
        Your level

        <input
            type="number"
            inputmode="numeric"
            min="1"
            max={MAX_LEVEL}
            value={settings.playerLevel}
            onchange={saveLevel}
        />
    </label>
</player-level>
