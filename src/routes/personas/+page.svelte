<script>
    import { PERSONA_COLUMN } from "@constants";

    import PageTitle from "@components/PageTitle.svelte";
    import Group from "@components/filters/Group.svelte";
    import NameSearch from "@components/NameSearch.svelte";
    import SortOrder from "@components/filters/SortOrder.svelte";
    import FilterList from "@components/filters/FilterList.svelte";
    import PersonaList from "@components/personas/PersonaList.svelte";
    import { NameFilter } from "@components/name-filter.svelte.js";
    import SkillChoices from "@components/filters/SkillChoices.svelte";
    import FilterSummary from "@components/filters/FilterSummary.svelte";
    import AffinityPicker from "@components/filters/AffinityPicker.svelte";
    import ToggleSetting from "@components/settings/ToggleSetting.svelte";
    import { PersonaSort } from "@components/filters/persona-sort.svelte.js";
    import {
        ArcanaFilter,
        LearnsFilter,
    } from "@components/filters/any-filter.svelte.js";
    import {
        AffinityFilter,
    } from "@components/filters/affinity-filter.svelte.js";

    let { data } = $props();

    const columns = Object.values(PERSONA_COLUMN);

    const nameFilter = new NameFilter();
    const learns = new LearnsFilter();
    const affinities = new AffinityFilter();
    const arcana = new ArcanaFilter();

    const filters = [nameFilter, learns, affinities, arcana];
    const isFound = (persona) => filters.every((f) => f.matches(persona));

    const everyArcana = $derived([...data.arcana.keys()]);
    const sort = $derived(new PersonaSort(everyArcana));

    let shouldShowHidden = $state(false);
    const showHidden = () => (shouldShowHidden = true);

    let filterList;
    const openFilterList = (event) => filterList.open(event);

    // Keeps the search text when the browser's back or forward returns to
    // this page, since the page's component is recreated on each visit.
    export const snapshot = {
        capture: () => nameFilter.text,
        restore: (text) => (nameFilter.text = text),
    };

    const game = $derived(data.game);
    const searchable = $derived(
        shouldShowHidden ? game.allPersonas : game.personas,
    );
    const personas = $derived(
        searchable.filter(isFound).toSorted(sort.compare),
    );

    const hiddenCount = $derived(
        game.allPersonas.filter(isFound).length - personas.length,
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

    <FilterList bind:this={filterList} found={personas.length}>
        <NameSearch filter={nameFilter} />

        <SortOrder {sort} {columns} />

        <SkillChoices filter={learns} skills={learnableSkills} />

        <AffinityPicker filter={affinities} />

        <Group filter={arcana} choices={arcanaNames}>
            {#snippet choice(name)}
                <arcana data-arcana={name}>{name}</arcana>
            {/snippet}
        </Group>

        <ToggleSetting bind:checked={shouldShowHidden}>
            Show hidden Personas
        </ToggleSetting>
    </FilterList>

    <PersonaList {personas} {sort}>
        {#snippet search()}
            <FilterSummary
                filters={[nameFilter, learns, ...affinities.entries, arcana]}
                open={openFilterList}
            />
        {/snippet}

        {#snippet hidden()}
            {#if hiddenCount}
                <hidden>
                    <button onclick={showHidden}>
                        Show {hiddenCount} hidden {personaWord(hiddenCount)}.
                    </button>
                </hidden>
            {/if}
        {/snippet}
    </PersonaList>
</section>
