<script>
    import {
        SORT,
        LOCALE,
        RESOURCE,
        SKILL_TYPE,
        SKILL_COLUMN,
    } from "@constants";

    import PageTitle from "@components/PageTitle.svelte";
    import Group from "@components/filters/Group.svelte";
    import NameSearch from "@components/NameSearch.svelte";
    import SkillList from "@components/skills/SkillList.svelte";
    import FilterList from "@components/filters/FilterList.svelte";
    import { NameFilter } from "@components/name-filter.svelte.js";
    import FilterSummary from "@components/filters/FilterSummary.svelte";
    import {
        CostFilter,
        TypeFilter,
    } from "@components/filters/any-filter.svelte.js";

    let { data } = $props();

    let sort = $state({ column: SKILL_COLUMN.name, direction: SORT.ascending });

    const filter = new NameFilter();
    const searchFilter = (skill) => filter.matchesAny(skill);

    const type = new TypeFilter();
    const cost = new CostFilter();

    const filters = [type, cost];

    let filterList;
    const openFilterList = () => filterList.open();

    // Keeps the search and sort when the browser's back or forward
    // returns to this page, since the page's component is recreated on each
    // visit.
    export const snapshot = {
        capture: () => ({ text: filter.text, sort }),
        restore: (saved) => {
            filter.text = saved.text;
            sort = saved.sort;
        },
    };

    const skillTypes = Object.values(SKILL_TYPE);
    const resources = Object.values(RESOURCE);

    const typeRank = (skill) => skillTypes.indexOf(skill.type);
    const resourceRank = (skill) => resources.indexOf(skill.cost?.resource);
    const amount = (skill) => skill.cost?.amount ?? 0;

    const byName = (a, b) => a.name.localeCompare(b.name, LOCALE);
    const byType = (a, b) => typeRank(a) - typeRank(b);

    // no cost, then SP, then HP, then the Theurgy gauge, each by its amount
    function byCost(a, b) {
        return resourceRank(a) - resourceRank(b) || amount(a) - amount(b);
    }

    const byColumn = {
        [SKILL_COLUMN.name]: byName,
        [SKILL_COLUMN.type]: byType,
        [SKILL_COLUMN.cost]: byCost,
    };

    function inSortOrder(a, b) {
        const compared = byColumn[sort.column](a, b);
        const isReversed = sort.direction === SORT.descending;

        return (isReversed ? -compared : compared) || byName(a, b);
    }

    const isSpent = (resource) =>
        data.game.skills.some((skill) => cost.describes(skill, resource));

    const spentResources = $derived(resources.filter(isSpent));

    const skills = $derived(
        data.game.skills
            .filter(type.matches)
            .filter(cost.matches)
            .filter(searchFilter)
            .sort(inSortOrder),
    );
</script>

<PageTitle name="Skills" />

<section>
    <header>Skills</header>

    <SkillList {skills} bind:sort>
        {#snippet search()}
            <NameSearch {filter} />
            <FilterSummary {filters} open={openFilterList} />
        {/snippet}
    </SkillList>

    <FilterList bind:this={filterList} found={skills.length}>
        <Group filter={type} choices={skillTypes}>
            {#snippet choice(skillType)}
                <type data-type={skillType}>{skillType}</type>
            {/snippet}
        </Group>

        <Group filter={cost} choices={spentResources}>
            {#snippet choice(resource)}
                <resource>{resource}</resource>
            {/snippet}
        </Group>
    </FilterList>
</section>
