<script>
    let { element, affinity } = $props();

    const label = $derived(`${element}: ${affinity}`);
</script>

<element data-affinity={affinity} aria-label={label} role="img">
    <name>{element}</name>
    <acronym>{element.acronym}</acronym>

    <affinity>
        <name>{affinity}</name>
        <acronym>{affinity.acronym}</acronym>
    </affinity>
</element>
