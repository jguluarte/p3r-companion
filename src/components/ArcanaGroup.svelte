<script>
    import { personasOf } from "@js/persona/persona.js";

    let { arcana } = $props();
</script>

<section style:--arcana-color={arcana.color}>
    <h2>{arcana.name}</h2>

    <ol>
        {#each personasOf(arcana) as persona (persona.name)}
            <li>
                <persona-name>{persona.name}</persona-name>
                <persona-level>{persona.level}</persona-level>
            </li>
        {/each}
    </ol>
</section>

<style>
    section {
        break-inside: avoid;
        padding-bottom: 1.75rem;
    }

    h2 {
        margin: 0 0 0.4rem;
        padding-bottom: 0.3rem;
        border-bottom: 2px solid var(--arcana-color);

        color: var(--arcana-color);
        font-size: 0.95rem;
        letter-spacing: 0.08em;
        text-transform: uppercase;
    }

    ol {
        margin: 0;
        padding: 0;
        list-style: none;
    }

    li {
        display: flex;
        justify-content: space-between;
        gap: 1rem;
        padding: 0.2rem 0;
        border-bottom: 1px solid var(--line);
    }

    persona-level {
        color: var(--dim);
        font-variant-numeric: tabular-nums;
    }
</style>
