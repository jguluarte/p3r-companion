<script>
    import { ALL_ARCANA } from "@js/arcana/arcana.js";

    let { filter } = $props();
</script>

<search>
    <input
        type="search"
        placeholder="Search Personas or skills"
        aria-label="Search Personas or skills"
        bind:value={filter.search}
    />

    <select aria-label="Arcana" bind:value={filter.arcana}>
        <option value={null}>All Arcana</option>

        {#each ALL_ARCANA as arcana (arcana.name)}
            <option value={arcana}>{arcana.name}</option>
        {/each}
    </select>
</search>
