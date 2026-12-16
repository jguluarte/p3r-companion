<script>
    import PersonaRow from "@components/PersonaRow.svelte";

    let { personas, filter } = $props();
</script>

<table-frame>
    <table>
        <thead>
            <tr>
                <th>Persona</th>
                <th>Lv</th>
                <th class="affinities">Affinities</th>
            </tr>
        </thead>

        <tbody>
            {#each personas as persona (persona.name)}
                <PersonaRow {persona} skillsFound={filter.skillsFound(persona)} />
            {:else}
                <tr><td colspan="3">Nothing matches.</td></tr>
            {/each}
        </tbody>
    </table>
</table-frame>

<style>
    table-frame {
        display: block;
        overflow-x: auto;
        margin: 0 0 12px;
        border: 1px solid var(--line);
        border-radius: 12px;
        background: var(--panel);
    }

    table {
        width: 100%;
        border-collapse: collapse;
        font-size: 14px;
    }

    th {
        padding: 8px 10px;
        text-align: left;

        color: var(--dim);
        font: 700 11px var(--mono);
        letter-spacing: 0.06em;
        text-transform: uppercase;
    }

    td {
        padding: 2px 10px;
        border-top: 1px solid var(--line);
    }

    @container (max-width: 760px) {
        th,
        td {
            padding-inline: 6px;
        }

        .affinities {
            display: none;
        }
    }
</style>
