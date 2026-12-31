<script>
    let { query, placeholder } = $props();

    let isEditing = $state(false);

    const startEditing = () => (isEditing = true);
    const stopEditing = () => (isEditing = false);

    const keepFocus = (event) => event.preventDefault();

    const icon = ({ type, arcana, element }) => ({
        "data-type": type,
        "data-arcana": arcana,
        "data-element": element,
    });

    function addFirstOnEnter(event) {
        const [first] = query.suggestions;

        if (event.key === "Enter" && first) query.addSuggested(first.filter);
    }
</script>

<search-field>
    <input
        type="search"
        {placeholder}
        bind:value={query.nameFilter.text}
        onfocus={startEditing}
        oninput={startEditing}
        onblur={stopEditing}
        onkeydown={addFirstOnEnter}
    />

    {#if isEditing && query.suggestions.length}
        <suggestions role="listbox" aria-label="Suggested filters">
            {#each query.suggestions as { filter, count }, index (filter)}
                <button
                    role="option"
                    aria-label={filter.text}
                    aria-selected={index === 0}
                    onmousedown={keepFocus}
                    onclick={() => query.addSuggested(filter)}
                    {...icon(filter)}
                >
                    {filter.text}
                    <count>{count}</count>
                </button>
            {/each}
        </suggestions>
    {/if}
</search-field>

{#each query.alternatives as filters (filters[0].field)}
    <alternatives>
        {#each filters as filter, index (filter)}
            {#if index}or{/if}

            <button
                aria-pressed="true"
                onclick={() => query.remove(filter)}
                {...icon(filter)}
            >
                {filter.text}
            </button>
        {/each}
    </alternatives>
{/each}
