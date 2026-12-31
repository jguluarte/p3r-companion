<script>
    import NumberPad from "./NumberPad.svelte";
    import MoveSlotPad from "./MoveSlotPad.svelte";
    import LearnedMovesPad from "./LearnedMovesPad.svelte";
    import * as model from "./edit-mode.svelte.js";

    let { editMode, ondone } = $props();

    const _map = new Map([
        [model.LevelStep,        NumberPad],
        [model.StatStep,         NumberPad],
        [model.LearnedMovesStep, LearnedMovesPad],
        [model.MoveSlotStep,     MoveSlotPad],
    ]);

    const step = $derived(editMode.current);
    const Pad = $derived(_map.get(step.constructor));

    function pressEnter({ key, target }) {
        if (key !== "Enter" || target.closest("button, dialog")) return;

        editMode.next();
    }
</script>

<svelte:window onkeydown={pressEnter} />

<edit-pad role="group" aria-label="Editing {editMode.persona.name}">
    <header>
        <name>{step.name}</name>
        <value>{step.value ?? "Empty"}</value>

        <button onclick={ondone}>Done</button>
    </header>

    {#key step}
        <Pad {step} onfilled={editMode.next} />
    {/key}

    <button disabled={editMode.isFirst} onclick={editMode.back}>Back</button>
    <button disabled={editMode.isLast} onclick={editMode.next}>Next</button>
</edit-pad>
