<script>
    let { element, affinity } = $props();

    const label = $derived(`${element.name}: ${affinity.name}`);
</script>

<element
    data-element={element.name}
    data-affinity={affinity.name}
    aria-label={label}
    role="img"
>
    <name>{element.name}</name>
    <acronym>{element.acronym}</acronym>

    <affinity>
        <name>{affinity.name}</name>
        <acronym>{affinity.acronym}</acronym>
    </affinity>
</element>
