<script>
    import { MAX_LEVEL } from "@constants";

    import Value from "./Value.svelte";

    let { persona, copy, onchange } = $props();

    function setLevel(level) {
        copy.level = level;
        onchange();
    }

    const lower = () => setLevel(copy.level - 1);
    const raise = () => setLevel(copy.level + 1);
</script>

<!-- iOS Safari shows no pressed button without a touch listener -->
<level class="editable" role="group" ontouchstart={() => {}}>
    <button
        aria-label="Lower the level"
        disabled={copy.level === persona.level}
        onclick={lower}
    ></button>

    <Value
        label="Level"
        value={copy.level}
        min={persona.level}
        max={MAX_LEVEL}
        onchange={setLevel}
    />

    <button
        aria-label="Raise the level"
        disabled={copy.level === MAX_LEVEL}
        onclick={raise}
    ></button>
</level>
