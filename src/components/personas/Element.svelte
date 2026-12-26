<script>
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
    <tile></tile>
    <name>{element}</name>
    <affinity>{affinity}</affinity>
</element>
