<script>
    let { persona } = $props();

    const href = $derived(`#/personas/${persona.slug}`);
</script>

<a class="persona" {href} style:--arcana-color={persona.arcana.color}>
    {persona.name}
</a>
