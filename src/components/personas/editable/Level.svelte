<script>
    import { MAX_LEVEL } from "@constants";

    import Value from "./Value.svelte";

    let { persona, copy, registered, onchange } = $props();

    function changeLevel(level) {
        copy.changeLevel(level, { persona, registered });
        onchange();
    }
</script>

<level>
    Level
    <Value
        label="level"
        value={copy.level}
        min={persona.level}
        max={MAX_LEVEL}
        onchange={changeLevel}
    />
</level>
