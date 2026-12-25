<script module>
    import { ELEMENT } from "@constants";

    // Each element drawn in a 24 by 24 box: a solid shape filled in its
    // colour, and lines stroked in it
    const drawings = new Map([
        [ELEMENT.slash, {
            solid: "M5 15L10.25 11L13 5L7.75 9ZM7 20L14.4 13.6L19 5L11.6 11.4Z"
                + "M12 21L17.25 17L20 11L14.75 15Z",
        }],
        [ELEMENT.strike, {
            solid: "M3.5 5h3.125v6h1.5V5h3.125v6h1.5V5h3.125v6h1.5V5H20.5"
                + "V17H17v4H8v-4H3.5Z",
        }],
        [ELEMENT.pierce, {
            solid: "M20.5 3.5L17.8 10.7L13.3 6.2Z",
            line: "M3.5 20.5L15 9",
        }],
        [ELEMENT.fire, {
            solid: "M12 2C13.5 6 18.5 8.5 18.5 14.5A6.5 6.5 0 0 1 5.5 14.5"
                + "C5.5 11 7.5 9 8.5 7C9.5 9.5 10.5 10.5 11.5 10.5"
                + "C11 7.5 11 4.5 12 2ZM12 13C13.5 15 15 16 15 17.5"
                + "A3 3 0 0 1 9 17.5C9 16 10.5 15 12 13Z",
        }],
        [ELEMENT.ice, {
            line: "M12 2.5V21.5M3.77 7.25L20.23 16.75M3.77 16.75L20.23 7.25"
                + "M9.5 4L12 6.5L14.5 4M17.68 5.83L16.76 9.25L20.18 10.17"
                + "M20.18 13.83L16.76 14.75L17.68 18.17M14.5 20L12 17.5L9.5 20"
                + "M6.32 18.17L7.24 14.75L3.82 13.83M3.82 10.17L7.24 9.25"
                + "L6.32 5.83",
        }],
        [ELEMENT.elec, {
            solid: "M14 1.5L4.5 13.5H11L9.5 22.5L19.5 9.5H13Z",
        }],
        [ELEMENT.wind, {
            line: "M2 8.5H14.5A3 3 0 1 0 11.5 5.5M2 12.5H19A3 3 0 1 1 16 15.5"
                + "M4 16.5H10",
        }],
        [ELEMENT.light, {
            solid: "M7.5 12a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0 -9 0Z",
            line: "M12 1.5V5.5M12 18.5V22.5M1.5 12H5.5M18.5 12H22.5"
                + "M4.6 4.6L7.1 7.1M16.9 16.9L19.4 19.4M4.6 19.4L7.1 16.9"
                + "M16.9 7.1L19.4 4.6",
        }],
        [ELEMENT.dark, {
            solid: "M11.5 3A9 9 0 1 0 19.2 15.8A7.5 7.5 0 0 1 11.5 3Z",
        }],
        [ELEMENT.almighty, {
            solid: "M9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z",
            line: "M5.2 12a6.8 6.8 0 1 0 13.6 0a6.8 6.8 0 1 0 -13.6 0"
                + "M1.6 12a10.4 10.4 0 1 0 20.8 0a10.4 10.4 0 1 0 -20.8 0",
        }],
    ]);
</script>

<script>
    let { element, ...attributes } = $props();

    const drawing = $derived(drawings.get(element));
</script>

<element-icon data-element={element} {...attributes}>
    <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={drawing.solid} />
        <path class="line" d={drawing.line} />
    </svg>
</element-icon>
