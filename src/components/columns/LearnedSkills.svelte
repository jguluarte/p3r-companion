<script>
    import NameSearch from "@components/NameSearch.svelte";
    import { NameFilter } from "@components/name-filter.svelte.js";

    import ColumnValues from "./ColumnValues.svelte";

    let { filter, skills } = $props();

    const search = new NameFilter();

    const found = $derived(skills.filter(search.matches));
</script>

<NameSearch filter={search} />

<ColumnValues {filter} values={found}>
    {#snippet label(skill)}
        <skill data-type={skill.type}>{skill.name}</skill>
    {/snippet}
</ColumnValues>
