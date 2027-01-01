<script>
    import { MAX_LEVEL } from "@constants";

    let { persona, draft } = $props();

    const lower = () => (draft.level -= 1);
    const raise = () => (draft.level += 1);

    const selectText = ({ currentTarget: input }) => input.select();

    function enterLevel({ currentTarget: input }) {
        const typed = parseInt(input.value);
        const inRange = Math.min(Math.max(typed, persona.level), MAX_LEVEL);

        if (!Number.isNaN(typed)) draft.level = inRange;

        input.value = draft.level;
    }
</script>

<level>
    Level

    <!-- iOS Safari shows no pressed button without a touch listener -->
    <value class="editable" role="group" ontouchstart={() => {}}>
        <button
            aria-label="Lower the level"
            disabled={draft.level === persona.level}
            onclick={lower}
        ></button>

        <input
            aria-label="Level"
            inputmode="numeric"
            value={draft.level}
            onfocus={selectText}
            onchange={enterLevel}
        />

        <button
            aria-label="Raise the level"
            disabled={draft.level === MAX_LEVEL}
            onclick={raise}
        ></button>
    </value>
</level>
