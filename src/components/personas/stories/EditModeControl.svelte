<script>
    import { untrack } from "svelte";

    import { page } from "$app/state";

    let { persona, editing, onchange } = $props();

    const { compendium } = page.data.game;

    const isEditing = $derived(Boolean(compendium.draftOf(persona)));

    function followControl() {
        const isInStep = editing === untrack(() => isEditing);

        if (isInStep) return;

        if (editing) compendium.startDraft(persona);
        else compendium.dropDraft(persona);
    }

    function followPage() {
        const isInStep = isEditing === untrack(() => editing);

        if (!isInStep) untrack(() => onchange(isEditing));
    }

    $effect(followControl);
    $effect(followPage);
</script>
