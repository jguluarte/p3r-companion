<script>
    import { PERSONA_COLUMN } from "@constants";

    import PageTitle from "@components/PageTitle.svelte";
    import Group from "@components/filters/Group.svelte";
    import NameSearch from "@components/NameSearch.svelte";
    import SortOrder from "@components/filters/SortOrder.svelte";
    import RuleGroup from "@components/filters/RuleGroup.svelte";
    import FilterList from "@components/filters/FilterList.svelte";
    import PersonaList from "@components/personas/PersonaList.svelte";
    import { NameFilter } from "@components/name-filter.svelte.js";
    import SkillChoices from "@components/filters/SkillChoices.svelte";
    import FilterSummary from "@components/filters/FilterSummary.svelte";
    import ToggleSetting from "@components/settings/ToggleSetting.svelte";
    import AffinityChoices from "@components/filters/AffinityChoices.svelte";
    import { PersonaSort } from "@components/filters/persona-sort.svelte.js";
    import {
        PersonaSearch,
    } from "@components/filters/persona-search.svelte.js";
    import {
        ArcanaEditor,
        LearnsEditor,
        AffinityEditor,
    } from "@components/filters/rule-editor.svelte.js";

    let { data } = $props();

    const columns = Object.values(PERSONA_COLUMN);

    const nameFilter = new NameFilter();
    const personaSearch = new PersonaSearch();

    const learns = new LearnsEditor(personaSearch);
    const affinities = new AffinityEditor(personaSearch);
    const arcana = new ArcanaEditor(personaSearch);

    const groups = [nameFilter, personaSearch, learns, affinities, arcana];
    const filters = [nameFilter, personaSearch];
    const isFound = (persona) => filters.every((f) => f.matches(persona));

    const everyArcana = $derived([...data.arcana.keys()]);
    const sort = $derived(new PersonaSort(everyArcana));

    let shouldShowAll = $state(false);
    let shouldShowDLC = $state(false);

    const showAll = () => (shouldShowAll = true);

    let filterList;
    const openFilterList = (event) => filterList.open(event);

    // Keeps the search text when the browser's back or forward returns to
    // this page, since the page's component is recreated on each visit.
    export const snapshot = {
        capture: () => nameFilter.text,
        restore: (text) => (nameFilter.text = text),
    };

    const game = $derived(data.game);

    const isUnavailable = (persona) => !game.areAvailable([persona]);

    const unavailable = $derived(game.allPersonas.filter(isUnavailable));
    const unownedDLC = $derived(unavailable.filter((persona) => persona.isDLC));
    const locked = $derived(unavailable.filter((persona) => !persona.isDLC));

    const searchable = $derived([
        ...game.personas,
        ...(shouldShowAll ? locked : []),
        ...(shouldShowDLC ? unownedDLC : []),
    ]);
    const personas = $derived(
        searchable.filter(isFound).toSorted(sort.compare),
    );

    const hiddenCount = $derived(
        shouldShowAll ? 0 : locked.filter(isFound).length,
    );
    const personaWord = (count) => (count === 1 ? "Persona" : "Personas");

    const isLearnable = (skill) =>
        searchable.some((p) => learns.describes(p, skill.name));
    const hasPersona = (name) =>
        searchable.some((p) => arcana.describes(p, name));

    const learnableSkills = $derived(game.skills.filter(isLearnable));
    const arcanaNames = $derived(everyArcana.filter(hasPersona));
</script>

<PageTitle name="Personas" />

<section>
    <header>Personas</header>

    <FilterList bind:this={filterList} found={personas.length} {groups}>
        <NameSearch filter={nameFilter} />

        <SortOrder {sort} {columns} />

        <SkillChoices filter={learns} skills={learnableSkills} />

        <AffinityChoices editor={affinities} />

        <Group filter={arcana} choices={arcanaNames}>
            {#snippet choice(name)}
                <arcana data-arcana={name}>{name}</arcana>
            {/snippet}
        </Group>

        <ToggleSetting bind:checked={shouldShowAll}>
            Show all Personas
        </ToggleSetting>

        {#if unownedDLC.length}
            <ToggleSetting bind:checked={shouldShowDLC}>
                Show DLC Personas
            </ToggleSetting>
        {/if}

        {#snippet rules()}
            <RuleGroup search={personaSearch} />
        {/snippet}
    </FilterList>

    <PersonaList {personas} {sort}>
        {#snippet search()}
            <FilterSummary filters={[nameFilter]} open={openFilterList} />

            {#if personaSearch.canClear}
                <RuleGroup search={personaSearch} />
            {/if}
        {/snippet}

        {#snippet hidden()}
            {#if hiddenCount}
                <hidden>
                    <button onclick={showAll}>
                        Show {hiddenCount} hidden {personaWord(hiddenCount)}.
                    </button>
                </hidden>
            {/if}
        {/snippet}
    </PersonaList>
</section>
