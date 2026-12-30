<script>
    let { arcana, isRegistered, label, children, ...attributes } = $props();
</script>

<compendium-card
    data-arcana={arcana}
    data-registered={isRegistered}
    aria-label={label}
    title={label}
    {...attributes}
>
    {@render children?.()}
</compendium-card>
