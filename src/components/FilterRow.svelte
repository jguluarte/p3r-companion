<script>
    import { ALL_ARCANA } from "@js/arcana/arcana.js";

    let { search = $bindable(), arcana = $bindable() } = $props();
</script>

<filter-row>
    <input
        type="search"
        bind:value={search}
        placeholder="Search Personas or skills"
        aria-label="Search Personas or skills"
    />

    <select bind:value={arcana} aria-label="Arcana">
        <option value={null}>All Arcana</option>

        {#each ALL_ARCANA as choice (choice.name)}
            <option value={choice}>{choice.name}</option>
        {/each}
    </select>
</filter-row>

<style>
    filter-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
        margin: 0 0 10px;
    }

    input,
    select {
        min-height: 44px;
        padding: 0 10px;
        border: 1px solid color-mix(in oklab, var(--ink) 45%, var(--background));
        border-radius: 10px;

        background: var(--panel);
        color: var(--ink);
        font: 16px Inter, sans-serif;
    }

    input {
        flex: 1 1 220px;
    }

    @container (max-width: 760px) {
        select {
            flex: 1 1 0;
        }

        input {
            order: 1;
            flex-basis: 100%;
        }
    }
</style>
