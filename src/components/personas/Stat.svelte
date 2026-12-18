<script>
    let { stat, value, scale, highest } = $props();

    const share = $derived(value / scale);
    const isHighest = $derived(value === highest);
    const label = $derived(`${stat.name}: ${value}`);
</script>

<stat class:highest={isHighest} aria-label={label} role="img">
    <b>{stat.acronym}</b>
    <bar style:--share={share}></bar>
    <value>{value}</value>
</stat>
