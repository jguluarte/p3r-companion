<script>
    import ElementIcon from "./ElementIcon.svelte";
    import AffinityIcon from "./AffinityIcon.svelte";

    let { element, affinity } = $props();

    const label = $derived(`${element}: ${affinity}`);
</script>

<element
    data-element={element}
    data-affinity={affinity}
    aria-label={label}
    title={label}
    role="img"
>
    <ElementIcon {element} />

    <affinity>
        <AffinityIcon {affinity} />
        <name>{affinity}</name>
    </affinity>
</element>
