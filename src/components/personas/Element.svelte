<script>
    let { element, affinity } = $props();

    const label = $derived(`${element.name}: ${affinity.name}`);
</script>

<element data-affinity={affinity.name} aria-label={label} role="img">
    <name>{element.name}</name>
    <acronym>{element.acronym}</acronym>

    <value>
        <name>{affinity.name}</name>
        <acronym>{affinity.acronym}</acronym>
    </value>
</element>
