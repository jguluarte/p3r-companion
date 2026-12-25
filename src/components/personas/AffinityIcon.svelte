<script>
    import { AFFINITY } from "@constants";

    let { affinity } = $props();

    const icons = {
        [AFFINITY.weak]: weak,
        [AFFINITY.resist]: resist,
        [AFFINITY.null]: nullified,
        [AFFINITY.repel]: repel,
        [AFFINITY.drain]: drain,
    };
</script>

{#snippet weak()}
    <path d="M8 2.5v7M8 13v.01" />
{/snippet}

{#snippet resist()}
    <path d="M3 3h10v5c0 3.5-2.5 5.5-5 6.5C5.5 13.5 3 11.5 3 8Z" />
{/snippet}

{#snippet nullified()}
    <circle cx="8" cy="8" r="5.5" />
    <path d="M4.1 4.1l7.8 7.8" />
{/snippet}

{#snippet repel()}
    <path d="M4.5 14V6.5a3.5 3.5 0 0 1 7 0V13M9 10.5l2.5 2.5 2.5-2.5" />
{/snippet}

{#snippet drain()}
    <path
        d="M8 13.5C5 11.5 2.5 9.5 2.5 6.5 2.5 4.5 4 3 5.8 3 6.9 3 7.6 3.6 8
            4.4 8.4 3.6 9.1 3 10.2 3 12 3 13.5 4.5 13.5 6.5 13.5 9.5 11 11.5 8
            13.5Z"
    />
{/snippet}

<svg viewBox="0 0 16 16" aria-hidden="true">
    {@render icons[affinity]?.()}
</svg>
