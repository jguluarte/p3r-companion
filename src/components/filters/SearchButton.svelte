<script>
    let { isActive, open } = $props();
</script>

<button
    class={["search", { active: isActive }]}
    aria-label="Search"
    aria-haspopup="dialog"
    onclick={open}
></button>
