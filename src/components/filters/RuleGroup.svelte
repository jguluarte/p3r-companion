<script>
    import * as model from "./persona-search.svelte.js";

    import Rule from "./rules/Rule.svelte";
    import Self from "./RuleGroup.svelte";

    let { search, group = search } = $props();

    const isRoot = $derived(group === search);
    const isEdited = $derived(group === search.editedGroup);
</script>

<rule-group role="group" aria-label={isRoot ? "Filters" : "Group"}>
    {#each group.rules as rule, i (rule)}
        {#if i > 0}
            <button data-glue={group.glue} onclick={group.switchGlue}>
                {group.glue}
            </button>
        {/if}

        {#if rule instanceof model.RuleGroup}
            <Self {search} group={rule} />
        {:else}
            <rule>
                <Rule {rule} />

                <button
                    aria-label="Remove"
                    onclick={() => search.remove(rule)}
                ></button>
            </rule>
        {/if}
    {:else}
        <none>Nothing chosen yet</none>
    {/each}

    {#if isRoot && search.canClear}
        <button onclick={search.startGroup}>New group</button>
    {/if}

    {#if search.groups.length}
        <button aria-pressed={isEdited} onclick={() => search.edit(group)}>
            Add here
        </button>
    {/if}
</rule-group>
