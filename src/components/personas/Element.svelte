<script>
    let { element, affinity } = $props();

    const label = $derived(`${element.name}: ${affinity.name}`);
</script>

<element data-affinity={affinity.name} aria-label={label} role="img">
    <b>{element.acronym}</b>{affinity.acronym}
</element>
