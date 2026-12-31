<script>
    import {
        SORT,
        LOCALE,
        RESOURCE,
        SKILL_TYPE,
        SKILL_COLUMN,
    } from "@constants";

    import PageTitle from "@components/PageTitle.svelte";
    import NameSearch from "@components/NameSearch.svelte";
    import SkillList from "@components/skills/SkillList.svelte";
    import { SkillFilters } from "@components/column-filters.svelte.js";

    let { data } = $props();

    let sort = $state({ column: SKILL_COLUMN.name, direction: SORT.ascending });

    const filters = new SkillFilters();
    const searchFilter = (skill) => filters.matches(skill);

    // Keeps the search and sort when the browser's back or forward returns
    // to this page, since the page's component is recreated on each visit.
    export const snapshot = {
        capture: () => ({ text: filters.name.text, sort }),
        restore: (saved) => {
            filters.name.text = saved.text;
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

    const skills = $derived(
        data.game.skills.filter(searchFilter).sort(inSortOrder),
    );
</script>

<PageTitle name="Skills" />

<section>
    <header>Skills</header>

    <SkillList {skills} searched={data.game.skills} {filters} bind:sort>
        {#snippet search()}
            <NameSearch filter={filters.name} />

            {#if filters.isActive}
                <button onclick={filters.clear}>Clear filters</button>
            {/if}
        {/snippet}
    </SkillList>
</section>
