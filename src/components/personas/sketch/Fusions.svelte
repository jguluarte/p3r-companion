<script>
    let { persona } = $props();

    let isResult = $state(true);

    const flip = () => isResult = !isResult;
</script>

<fusions>
    <title>Fuse</title>

    <button onclick={flip}>
        <direction aria-hidden={ !isResult }>
            <verb>Create</verb> {persona.name}
        </direction>

        <direction aria-hidden={isResult}>
            <verb>Using</verb> {persona.name}
        </direction>

        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
            <path d="
                M4.5 2.5v11M2 5l2.5-2.5L7 5
                M11.5 13.5v-11M9 11l2.5 2.5L14 11
            " />
        </svg>
    </button>

    <recipes>
        {#if isResult}
            The recipes that create {persona.name} go here, one a row.
        {:else}
            The fusions that use {persona.name} go here, one a row.
        {/if}

        <button disabled>Show recipes past your progress</button>
    </recipes>
</fusions>
