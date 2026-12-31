<script>
    import { AFFINITY, RESISTIBLE_ELEMENT } from "@constants";

    import PageTitle from "@components/PageTitle.svelte";
    import Group from "@components/filters/Group.svelte";
    import NameSearch from "@components/NameSearch.svelte";
    import Element from "@components/personas/Element.svelte";
    import FilterList from "@components/filters/FilterList.svelte";
    import PersonaList from "@components/personas/PersonaList.svelte";
    import { NameFilter } from "@components/name-filter.svelte.js";
    import { Override } from "@components/filters/override.svelte.js";
    import SkillChoices from "@components/filters/SkillChoices.svelte";
    import FilterSummary from "@components/filters/FilterSummary.svelte";
    import ToggleSetting from "@components/settings/ToggleSetting.svelte";
    import {
        ArcanaFilter,
        LearnsFilter,
        WeakToFilter,
        ResistsFilter,
    } from "@components/filters/any-filter.svelte.js";

    let { data } = $props();

    const filter = new NameFilter();
    const searchFilter = (persona) => filter.matchesAny(persona);

    const learns = new LearnsFilter();
    const weakTo = new WeakToFilter();
    const resists = new ResistsFilter();
    const arcana = new ArcanaFilter();

    const override = new Override("Hidden Personas");

    const filters = [learns, weakTo, resists, arcana, override];
    const elements = Object.values(RESISTIBLE_ELEMENT);

    let filterList;
    const openFilterList = () => filterList.open();

    // Keeps the search text when the browser's back or forward returns to
    // this page, since the page's component is recreated on each visit.
    export const snapshot = {
        capture: () => filter.text,
        restore: (text) => (filter.text = text),
    };

    const searchable = $derived(
        override.isOn ? data.game.allPersonas : data.game.personas,
    );

    const personas = $derived(
        searchable
            .filter(searchFilter)
            .filter(learns.matches)
            .filter(weakTo.matches)
            .filter(resists.matches)
            .filter(arcana.matches),
    );

    const isLearnable = (skill) =>
        searchable.some((p) => learns.describes(p, skill.name));
    const hasPersona = (name) =>
        searchable.some((p) => arcana.describes(p, name));

    const learnableSkills = $derived(data.game.skills.filter(isLearnable));
    const arcanaNames = $derived([...data.arcana.keys()].filter(hasPersona));
</script>

<PageTitle name="Personas" />

<section>
    <header>Personas</header>

    <PersonaList {personas}>
        {#snippet search()}
            <NameSearch {filter} />
            <FilterSummary {filters} open={openFilterList} />
        {/snippet}
    </PersonaList>

    <FilterList bind:this={filterList} found={personas.length}>
        <SkillChoices filter={learns} skills={learnableSkills} />

        <Group filter={weakTo} choices={elements}>
            {#snippet choice(element)}
                <Element {element} affinity={AFFINITY.weak} />
            {/snippet}
        </Group>

        <Group filter={resists} choices={elements}>
            {#snippet choice(element)}
                <Element {element} affinity={AFFINITY.resist} />
            {/snippet}
        </Group>

        <Group filter={arcana} choices={arcanaNames}>
            {#snippet choice(name)}
                <arcana data-arcana={name}>{name}</arcana>
            {/snippet}
        </Group>

        <ToggleSetting bind:checked={override.isOn}>
            Show hidden Personas
        </ToggleSetting>
    </FilterList>
</section>
