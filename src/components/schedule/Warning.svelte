<script>
    import CheckOff from "./_checkOff.svelte";

    let { schedule } = $props();
</script>

<warning>
    <CheckOff {schedule}>
        {#snippet sign()}
            ⚠️
        {/snippet}
    </CheckOff>
</warning>
