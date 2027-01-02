<script>
    import { MAX_LEVEL } from "@constants";

    import Value from "./Value.svelte";

    let { persona, draft, onchange } = $props();

    function changeLevel(level) {
        draft.changeLevel(level, persona);
        onchange();
    }
</script>

<level>
    Level
    <Value
        label="level"
        value={draft.level}
        min={persona.level}
        max={MAX_LEVEL}
        onchange={changeLevel}
    />
</level>
