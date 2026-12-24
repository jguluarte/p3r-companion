<script>
    import { AFFINITY_ACRONYM, ELEMENT_ACRONYM } from "@constants";

    let { element, affinity } = $props();

    const label = $derived(`${element}: ${affinity}`);
</script>

<element
    data-element={element}
    data-affinity={affinity}
    aria-label={label}
    role="img"
>
    <name>{element}</name>
    <acronym>{ELEMENT_ACRONYM[element]}</acronym>

    <affinity>
        <name>{affinity}</name>
        <acronym>{AFFINITY_ACRONYM[affinity]}</acronym>
    </affinity>
</element>
