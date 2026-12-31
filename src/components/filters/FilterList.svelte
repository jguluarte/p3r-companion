<script>
    let { found, children } = $props();

    let dialog;

    export const open = () => dialog.showModal();

    const close = () => dialog.close();

    function closeOnBackdrop(event) {
        if (event.target === dialog) close();
    }
</script>

<dialog bind:this={dialog} aria-label="Filters" onclick={closeOnBackdrop}>
    <filter-list>
        <heading>
            <h2>Filters</h2>
            <found>{found} found</found>
            <button onclick={close}>Close</button>
        </heading>

        <contents>
            {@render children()}
        </contents>
    </filter-list>
</dialog>
