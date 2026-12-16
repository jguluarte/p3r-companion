<script>
    import { ALL_ARCANA } from "@js/arcana/arcana.js";

    import ArcanaGroup from "@components/ArcanaGroup.svelte";
</script>

<main>
    <h1>Personas</h1>

    <persona-list>
        {#each ALL_ARCANA as arcana (arcana.name)}
            <ArcanaGroup {arcana} />
        {/each}
    </persona-list>
</main>

<style>
    main {
        padding: 1.5rem;
    }

    h1 {
        margin: 0 0 1.5rem;
        font-size: 1.5rem;
    }

    persona-list {
        display: block;
        columns: 14rem;
        column-gap: 2.5rem;
    }
</style>
