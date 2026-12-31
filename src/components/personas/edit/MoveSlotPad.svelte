<script>
    import MoveSearch from "./MoveSearch.svelte";

    let { step, onfilled } = $props();

    let isSearching = $state(false);

    const search = () => (isSearching = true);
    const closeSearch = () => (isSearching = false);

    function put(move) {
        step.put(move);
        onfilled();
    }
</script>

<move-slot>
    <button onclick={search}>Find a move</button>
    <button disabled={!step.value} onclick={step.remove}>Remove</button>
</move-slot>

{#if isSearching}
    <MoveSearch
        persona={step.persona}
        copy={step.copy}
        onselect={put}
        onclose={closeSearch}
    />
{/if}
