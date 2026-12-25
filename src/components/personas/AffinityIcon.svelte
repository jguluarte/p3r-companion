<script module>
    import { AFFINITY } from "@constants";

    const solid = { fill: "currentColor" };

    const lined = {
        fill: "none",
        stroke: "currentColor",
        "stroke-width": 2.25,
        "stroke-linecap": "round",
    };

    const ring = {
        ...lined,
        d: "M3.75 12A8.25 8.25 0 1 0 20.25 12A8.25 8.25 0 1 0 3.75 12",
    };

    // Each affinity's mark on a 24 grid: a ring filled by how much of a hit
    // gets through. A Persona normal to an element has no mark
    const marks = {
        [AFFINITY.normal]: [],
        [AFFINITY.weak]: [
            ring,
            {
                ...solid,
                d: "M7.5 12A4.5 4.5 0 1 0 16.5 12A4.5 4.5 0 1 0 7.5 12",
            },
        ],
        [AFFINITY.resist]: [
            ring,
            { ...solid, d: "M12 3.75A8.25 8.25 0 0 0 12 20.25Z" },
        ],
        [AFFINITY.null]: [
            ring,
            { ...lined, d: "M6.17 17.83L17.83 6.17" },
        ],
        [AFFINITY.repel]: [
            { ...lined, d: "M16.12 4.86A8.25 8.25 0 1 0 19.97 14.14" },
            { ...solid, d: "M16.6 12.9L20.6 16.6L22.6 11.4Z" },
        ],
        [AFFINITY.drain]: [
            ring,
            { ...lined, d: "M12 7.75V16.25M7.75 12H16.25" },
        ],
    };
</script>

<script>
    let { affinity } = $props();
</script>

<svg viewBox="0 0 24 24" aria-hidden="true">
    {#each marks[affinity] as part (part.d)}
        <path {...part} />
    {/each}
</svg>
