<script>
    let { schedule } = $props();
</script>

{#each schedule.location as place}
    <location data-name={place}>{place}</location>{" "}
{/each}
