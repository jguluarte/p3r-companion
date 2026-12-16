<script>
    import { ELEMENTS } from "@js/persona/persona.js";

    let { affinities } = $props();

    const ELEMENT_LABELS = {
        slash: "Sl",
        strike: "Stk",
        pierce: "Pi",
        fire: "Fi",
        ice: "Ic",
        elec: "El",
        wind: "Wi",
        light: "Li",
        dark: "Da",
        almighty: "Al",
    };

    const AFFINITY_LABELS = {
        weak: "Wk",
        resist: "Rs",
        null: "Nu",
        repel: "Rp",
        drain: "Dr",
    };
</script>

<affinity-grid>
    {#each ELEMENTS as element (element)}
        {@const affinity = affinities[element]}

        <affinity-cell class={affinity}>
            <b>{ELEMENT_LABELS[element]}</b>
            {AFFINITY_LABELS[affinity] ?? "·"}
        </affinity-cell>
    {/each}
</affinity-grid>

<style>
    affinity-grid {
        display: inline-grid;
        grid-template-columns: repeat(10, minmax(26px, 1fr));
        gap: 2px;
    }

    affinity-cell {
        display: grid;
        place-items: center;
        min-height: 28px;
        padding: 2px 0;
        border-radius: 5px;

        background: var(--background);
        color: var(--dim);
        font: 700 11px/1.1 var(--mono);
    }

    .weak {
        background: color-mix(in oklab, #ff6b8b 18%, var(--background));
        color: #ff8fa6;
    }

    .resist {
        color: #9fd3ff;
    }

    .null {
        background: color-mix(in oklab, var(--accent) 14%, var(--background));
        color: #c8f0ff;
    }

    .repel {
        background: color-mix(in oklab, #b49bff 20%, var(--background));
        color: #d5c2ff;
    }

    .drain {
        background: color-mix(in oklab, #8fdc7a 18%, var(--background));
        color: #a8f0c4;
    }
</style>
