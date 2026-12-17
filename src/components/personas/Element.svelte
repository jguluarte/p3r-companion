<script>
    let { element, affinity } = $props();
</script>

<element
    data-affinity={affinity.name}
    role="img"
    aria-label="{element.name}: {affinity.name}"
>
    <b>{element.acronym}</b>{affinity.acronym}
</element>
