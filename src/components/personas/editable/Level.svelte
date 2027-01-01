<script>
    import { MAX_LEVEL } from "@constants";

    import Value from "./Value.svelte";

    let { persona, copy, onchange } = $props();

    function setLevel(level) {
        copy.level = level;
        onchange();
    }
</script>

<level class="editable">
    Level

    <Value
        label="Level"
        value={copy.level}
        min={persona.level}
        max={MAX_LEVEL}
        onchange={setLevel}
    />
</level>
