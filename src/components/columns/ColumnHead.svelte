<script>
    let { title, filter, children } = $props();

    const id = $props.id();
</script>

<button class={[filter.isActive && "active"]} popovertarget={id}>
    <title>{title}</title>
</button>

<column-filter {id} popover="auto" role="group" aria-label={title}>
    <header>
        {title}
        <button disabled={!filter.isActive} onclick={filter.clear}>Clear</button>
    </header>

    {@render children()}
</column-filter>
