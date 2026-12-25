<script module>
    import { ELEMENT } from "@constants";

    const solid = { fill: "currentColor" };

    const lined = {
        fill: "none",
        stroke: "currentColor",
        "stroke-width": 2.5,
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
    };

    // Each element's glyph on a 24 grid. The physical three share a colour,
    // so each is a weapon on the same diagonal: a sword, a hammer, an arrow
    const glyphs = {
        [ELEMENT.slash]: {
            ...solid,
            d: `M20.31 3.69L19.42 7.76L12.35 14.83L9.17 11.65L16.24 4.58Z
                M6.52 8.99L15.01 17.48L13.24 19.25L4.75 10.76Z
                M8.22 14.23L9.77 15.78L7.3 18.26L5.74 16.7Z
                M5.11 16.07L7.93 18.89L6.52 20.31L3.69 17.48Z`,
        },
        [ELEMENT.strike]: {
            ...solid,
            d: `M12.49 2.31L21.69 11.51L16.38 16.81L7.19 7.62Z
                M10.8 11.22L12.78 13.2L4.29 21.69L2.31 19.71Z`,
        },
        [ELEMENT.pierce]: {
            ...solid,
            d: `M21.37 2.63L19.25 13.24L16.99 8.99L11.05 14.93L10.97 19.39
                L8.99 21.37L8.36 15.64L2.63 15.01L4.61 13.03L9.07 12.95
                L15.01 7.01L10.76 4.75Z`,
        },
        [ELEMENT.fire]: {
            ...solid,
            "fill-rule": "evenodd",
            d: `M13 1.5C15 6 19 8.5 19 14.5A7 7 0 0 1 5 14.5
                C5 11.5 6.5 9 8.5 6.5L10.5 10.5C11.5 7.5 12.5 5 13 1.5Z
                M12 12.5C13.5 14.5 15 15.5 15 17.25A3 3 0 0 1 9 17.25
                C9 15.5 10.5 14.5 12 12.5Z`,
        },
        [ELEMENT.ice]: {
            ...lined,
            d: `M12 2.5L12 21.5 M3.77 7.25L20.23 16.75 M3.77 16.75L20.23 7.25
                M12 5.75L14.46 4.03 M12 5.75L9.54 4.03
                M6.59 8.88L6.33 5.89 M6.59 8.88L3.87 10.14
                M6.59 15.12L3.87 13.86 M6.59 15.12L6.33 18.11
                M12 18.25L9.54 19.97 M12 18.25L14.46 19.97
                M17.41 15.13L17.67 18.11 M17.41 15.13L20.13 13.86
                M17.41 8.88L20.13 10.14 M17.41 8.88L17.67 5.89`,
        },
        [ELEMENT.elec]: {
            ...solid,
            d: "M14 1.5L5.5 13.5H11.5L9.5 22.5L18.5 10H12.5L14 1.5Z",
        },
        [ELEMENT.wind]: {
            ...lined,
            d: `M2.5 9H14.5A3.25 3.25 0 1 0 11.25 5.75
                M2.5 15H18.5A3.25 3.25 0 1 1 15.25 18.25`,
        },
        [ELEMENT.light]: {
            ...solid,
            d: `M12 1.5Q13.6 10.4 22.5 12Q13.6 13.6 12 22.5
                Q10.4 13.6 1.5 12Q10.4 10.4 12 1.5Z`,
        },
        [ELEMENT.dark]: {
            ...solid,
            d: "M10.59 2.6A9.5 9.5 0 1 0 21.17 14.5A8 8 0 0 1 10.59 2.6Z",
        },
        [ELEMENT.almighty]: {
            ...solid,
            d: `M12 1.5L13.49 8.4L17.48 6.52L15.6 10.51L22.5 12L15.6 13.49
                L17.48 17.48L13.49 15.6L12 22.5L10.51 15.6L6.52 17.48L8.4 13.49
                L1.5 12L8.4 10.51L6.52 6.52L10.51 8.4Z`,
        },
    };
</script>

<script>
    let { element } = $props();
</script>

<svg viewBox="0 0 24 24" data-element={element} aria-hidden="true">
    <path {...glyphs[element]} />
</svg>
