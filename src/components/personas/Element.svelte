<script module>
    import { AFFINITY } from "@constants";

    // Each affinity's stamp over its element's icon, in the same 24 by 24
    // box: a solid shape and lines. Normal has none
    const stamps = new Map([
        [AFFINITY.weak, {
            line: "M1 1L3 2.4L3.8 4.2L5.2 5.2M23 1L21 2.4L20.2 4.2L18.8 5.2"
                + "M1 23L2.4 21L4.2 20.2L5.2 18.8"
                + "M23 23L21.6 21L19.8 20.2L18.8 18.8",
        }],
        [AFFINITY.resist, {
            line: "M0 0.75H24M0 4.75H24M0 8.75H24M0 12.75H24M0 16.75H24"
                + "M0 20.75H24M3 0.75V4.75M15 0.75V4.75M9 4.75V8.75"
                + "M21 4.75V8.75M3 8.75V12.75M15 8.75V12.75M9 12.75V16.75"
                + "M21 12.75V16.75M3 16.75V20.75M15 16.75V20.75M9 20.75V24"
                + "M21 20.75V24",
        }],
        [AFFINITY.null, {
            solid: "M12 1.5L21 4.5V12L12 22.5L3 12V4.5Z",
        }],
        [AFFINITY.repel, {
            solid: "M17 3.8L14 0.6L13.1 5.7Z",
            line: "M20.5 8.9A9 9 0 1 1 13.6 3.1",
        }],
        [AFFINITY.drain, {
            solid: "M17.5 1H20.5V4.5H24V7.5H20.5V11H17.5V7.5H14V4.5H17.5Z",
        }],
    ]);
</script>

<script>
    import ElementIcon from "@components/ElementIcon.svelte";

    let { element, affinity } = $props();

    const label = $derived(`${element}: ${affinity}`);
    const stamp = $derived(stamps.get(affinity));
</script>

<element
    data-element={element}
    data-affinity={affinity}
    aria-label={label}
    title={label}
    role="img"
>
    <ElementIcon {element} />

    {#if stamp}
        <stamp>
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={stamp.solid} />
                <path class="line" d={stamp.line} />
            </svg>
        </stamp>
    {/if}

    <name>{element}</name>
    <affinity>{affinity}</affinity>
</element>
