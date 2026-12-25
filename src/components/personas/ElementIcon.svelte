<script>
    import { ELEMENT } from "@constants";

    let { element } = $props();

    const icons = {
        [ELEMENT.slash]: slash,
        [ELEMENT.strike]: strike,
        [ELEMENT.pierce]: pierce,
        [ELEMENT.fire]: fire,
        [ELEMENT.ice]: ice,
        [ELEMENT.elec]: elec,
        [ELEMENT.wind]: wind,
        [ELEMENT.light]: light,
        [ELEMENT.dark]: dark,
        [ELEMENT.almighty]: almighty,
    };
</script>

<!-- the physical three share a colour, so their weapons differ in mass and
angle: a sabre's wide curved blade and a war-hammer, both on the diagonal,
and an upright spear -->
{#snippet slash()}
    <g transform="translate(-1.5 -1.5) rotate(45 12 12)">
        <path d="M9.5 17Q4.5 7 15.5.5Q12.5 8 14.5 17Z" />
        <rect x="8.5" y="17" width="7" height="2.5" rx="1" />
        <rect x="10.75" y="19.5" width="2.5" height="4.5" rx="1" />
    </g>
{/snippet}

{#snippet strike()}
    <g transform="rotate(45 12 12)">
        <rect x="7.5" y="3" width="9" height="6.5" rx="1.5" />
        <rect x="10.75" y="9.5" width="2.5" height="14.5" rx="1" />
    </g>
{/snippet}

{#snippet pierce()}
    <path d="M12 1.5 16.25 11H7.75Z" />
    <rect x="10.25" y="11" width="3.5" height="2" rx=".75" />
    <rect x="10.9" y="13" width="2.2" height="9.5" rx="1" />
{/snippet}

{#snippet fire()}
    <path
        fill-rule="evenodd"
        d="M12 22C7.3 22 4.5 18.8 4.5 15C4.5 11.6 6.6 9.7 7.6 7C9.2 8.4 9.8
            10.2 9.6 12C11.6 9.6 12.4 6 11.4 2C16 4.2 19.5 9 19.5 14.8C19.5 19
            16.4 22 12 22ZM12 19.3C10.4 19.3 9.4 18.2 9.4 16.8C9.4 15.4 10.7
            14.5 12 13C13.3 14.5 14.6 15.4 14.6 16.8C14.6 18.2 13.6 19.3 12
            19.3Z"
    />
{/snippet}

{#snippet ice()}
    <g class="stroked">
        <path d="M12 2.5v19M3.8 7.25l16.4 9.5M3.8 16.75l16.4-9.5" />
        <path
            d="M9.47 3.97 12 6.25l2.53-2.28M17.69 5.8l-.71 3.32 3.23
                1.06M20.21 13.82l-3.23 1.06.71 3.32M14.53 20.03 12
                17.75l-2.53 2.28M6.31 18.2l.71-3.32-3.23-1.06M3.79
                10.18l3.23-1.06-.71-3.32"
        />
    </g>
{/snippet}

{#snippet elec()}
    <path d="M10 2h6l-3 7.8h5L8.5 22 11 13H6Z" />
{/snippet}

{#snippet wind()}
    <g class="stroked">
        <path d="M2.5 7H13A2.25 2.25 0 1 0 10.75 4.75" />
        <path d="M2.5 12H18A2.25 2.25 0 1 1 15.75 14.25" />
        <path d="M4.5 17H12A2.25 2.25 0 1 1 9.75 19.25" />
    </g>
{/snippet}

{#snippet light()}
    <circle cx="12" cy="12" r="4" />
    <path
        class="stroked"
        d="M12 2.75v2M12 19.25v2M2.75 12h2M19.25 12h2M5.46 5.46l1.41
            1.41M17.13 17.13l1.41 1.41M5.46 18.54l1.41-1.41M17.13
            6.87l1.41-1.41"
    />
{/snippet}

{#snippet dark()}
    <path d="M17 3.7A9 9 0 1 0 17 20.3A9.5 9.5 0 0 1 17 3.7Z" />
{/snippet}

{#snippet almighty()}
    <circle cx="12" cy="12" r="1.75" />
    <g class="stroked">
        <circle cx="12" cy="12" r="5.25" />
        <path
            d="M21.18 14.46A9.5 9.5 0 0 1 14.46 21.18M9.54 21.18A9.5 9.5 0 0
                1 2.82 14.46M2.82 9.54A9.5 9.5 0 0 1 9.54 2.82M14.46 2.82A9.5
                9.5 0 0 1 21.18 9.54"
        />
    </g>
{/snippet}

<svg class="element-icon" viewBox="0 0 24 24" aria-hidden="true">
    {@render icons[element]?.()}
</svg>
