<script>
    import { page } from "$app/state";

    import NameSearch from "@components/NameSearch.svelte";
    import { NameFilter } from "@components/name-filter.svelte.js";

    import Group from "./Group.svelte";

    let { filter, skills } = $props();

    const search = new NameFilter();

    const isSearchedFor = (skill) => search.text && search.matchesAny(skill);
    const isOffered = (skill) => filter.has(skill.name) || isSearchedFor(skill);

    const offered = $derived(skills.filter(isOffered).map(({ name }) => name));
</script>

<Group {filter} choices={offered}>
    <NameSearch filter={search} placeholder="Skill name" />

    {#snippet choice(name)}
        <skill data-type={page.data.skills.get(name).type}>{name}</skill>
    {/snippet}
</Group>
