<script>
    import AffinityGrid from "@components/AffinityGrid.svelte";

    let { persona, skillsFound } = $props();

    function learned(skill) {
        if (persona.isInnate(skill)) return `${skill.name} from the start`;

        return `${skill.name} at Lv ${skill.level}`;
    }
</script>

<tr style:--arcana-color={persona.arcana.color}>
    <td>
        <arcana-pill>{persona.arcana.name}</arcana-pill>
        <persona-name>{persona.name}</persona-name>

        {#if persona.dlc}
            <persona-tag class="dlc">DLC</persona-tag>
        {:else if persona.isSpecial}
            <persona-tag>Special</persona-tag>
        {/if}

        {#if skillsFound.length}
            <small>{skillsFound.slice(0, 2).map(learned).join(", ")}</small>
        {/if}
    </td>

    <td class="level">{persona.level}</td>

    <td class="affinities">
        <AffinityGrid affinities={persona.affinities} />
    </td>
</tr>

<style>
    td {
        padding: 2px 10px;
        border-top: 1px solid var(--line);
        vertical-align: middle;
    }

    td:first-child {
        border-left: 4px solid var(--arcana-color);
    }

    arcana-pill {
        display: inline-block;
        margin-right: 7px;
        padding: 4px 7px 3px;
        border: 1px solid
            color-mix(in oklab, var(--arcana-color) 45%, transparent);
        border-radius: 999px;
        vertical-align: 2px;

        background: color-mix(in oklab, var(--arcana-color) 16%, transparent);
        color: var(--arcana-color);
        font: 700 13px/1 var(--mono);
        letter-spacing: 0.06em;
        text-transform: uppercase;
        white-space: nowrap;
    }

    persona-name {
        display: inline-block;
        min-width: 44px;
        padding: 12px 0;

        font-weight: 600;
        text-decoration: underline;
        text-decoration-color:
            color-mix(in oklab, var(--arcana-color) 60%, transparent);
        text-underline-offset: 3px;
    }

    persona-tag {
        display: inline-block;
        margin-left: 6px;
        padding: 2px 5px;
        border: 1px solid var(--line);
        border-radius: 6px;
        vertical-align: 2px;

        color: var(--dim);
        font: 700 11px var(--mono);
        letter-spacing: 0.05em;
        text-transform: uppercase;
    }

    persona-tag.dlc {
        border-color: color-mix(in oklab, #7aa2ff 45%, transparent);
        color: #7aa2ff;
    }

    small {
        display: block;
        color: var(--dim);
    }

    .level {
        color: var(--dim);
        font: 700 13px var(--mono);
        white-space: nowrap;
    }

    @container (max-width: 760px) {
        td {
            padding-inline: 6px;
        }

        .affinities {
            display: none;
        }
    }
</style>
