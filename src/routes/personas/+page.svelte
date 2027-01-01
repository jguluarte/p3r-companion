<script>
    import { PERSONA_COLUMN } from "@constants";

    import PageTitle from "@components/PageTitle.svelte";
    import Group from "@components/filters/Group.svelte";
    import NameSearch from "@components/NameSearch.svelte";
    import Sentence from "@components/filters/Sentence.svelte";
    import SortOrder from "@components/filters/SortOrder.svelte";
    import FilterList from "@components/filters/FilterList.svelte";
    import PersonaList from "@components/personas/PersonaList.svelte";
    import SkillChoices from "@components/filters/SkillChoices.svelte";
    import SearchButton from "@components/filters/SearchButton.svelte";
    import ToggleSetting from "@components/settings/ToggleSetting.svelte";
    import AffinityChoices from "@components/filters/AffinityChoices.svelte";
    import { PersonaSort } from "@components/filters/persona-sort.svelte.js";
    import {
        SearchedSkills,
        SearchSentence,
        SearchedAffinities,
    } from "@components/filters/search-sentence.svelte.js";

    let { data } = $props();

    const columns = Object.values(PERSONA_COLUMN);

    const sentence = new SearchSentence();

    const nameRule = sentence.nameRule;
    const learns = new SearchedSkills(sentence);
    const affinities = new SearchedAffinities(sentence);
    const arcana = sentence.arcanaRule;

    const groups = [nameRule, learns, affinities, arcana];
    const isFound = sentence.matches;

    const everyArcana = $derived([...data.arcana.keys()]);
    const sort = $derived(new PersonaSort(everyArcana));

    let shouldShowAll = $state(false);
    let shouldShowDLC = $state(false);

    const showAll = () => (shouldShowAll = true);

    let filterList;
    const openFilterList = (event) => filterList.open(event);

    function openFilterListOn(rule, event) {
        filterList.open(event);
        affinities.edit(rule);
    }

    // Keeps the search, sort and switches when the browser's back or forward
    // returns to this page, since the page's component is recreated on each
    // visit.
    export const snapshot = {
        capture: () => ({
            conditions: sentence.capture(),
            sort: sort.capture(),
            shouldShowAll,
            shouldShowDLC,
        }),
        restore: (saved) => {
            sentence.restore(saved.conditions);
            sort.restore(saved.sort);
            shouldShowAll = saved.shouldShowAll;
            shouldShowDLC = saved.shouldShowDLC;
        },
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
        {#snippet summary()}
            <Sentence {sentence} edit={affinities.edit} />
        {/snippet}

        <NameSearch filter={nameRule} />

        <SortOrder {sort} {columns} />

        <SkillChoices filter={learns} skills={learnableSkills} />

        <AffinityChoices search={affinities} />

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
    </FilterList>

    <PersonaList {personas} {sort}>
        {#snippet search()}
            <Sentence {sentence} edit={openFilterListOn} />
            <SearchButton isActive={!sentence.isEmpty} open={openFilterList} />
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
