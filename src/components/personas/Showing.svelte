<script>
    import { VERSION } from "@constants";

    let { versions } = $props();

    const { name } = $derived(versions.persona);

    const isCarried = $derived(versions.shown === VERSION.carried);
    const isFresh = $derived(isCarried && versions.carried.isDefault);
</script>

<showing data-version={versions.shown}>
    {isFresh ? "carried fresh" : versions.shown}

    {#if isCarried}
        <button
            aria-label="Stop carrying {name}"
            onclick={versions.stopCarrying}
        ></button>
    {/if}
</showing>
