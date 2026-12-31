<script>
    import { LOCALE } from "@constants";

    let { name, value, gain, canLower, canRaise, lower, raise } = $props();

    const signed = new Intl.NumberFormat(LOCALE, { signDisplay: "always" });
</script>

<number>
    <title>{name}</title>

    {#if gain !== 0}
        <gain>{signed.format(gain)}</gain>
    {/if}

    <button
        aria-label="Lower {name}"
        disabled={!canLower}
        onclick={lower}
    ></button>

    <value>{value}</value>

    <button
        aria-label="Raise {name}"
        disabled={!canRaise}
        onclick={raise}
    ></button>
</number>
