<script>
    import {
        SORT,
        LOCALE,
        NO_COST,
        RESOURCE,
        SKILL_TYPE,
        SKILL_COLUMN,
    } from "@constants";

    import PageTitle from "@components/PageTitle.svelte";
    import SkillList from "@components/skills/SkillList.svelte";
    import { NameFilter } from "@components/name-filter.svelte.js";

    let { data } = $props();

    let type = $state("");
    let cost = $state("");
    let sort = $state({ column: SKILL_COLUMN.name, direction: SORT.ascending });

    const filter = new NameFilter();
    const searchFilter = (skill) => filter.matchesAny(skill);

    const typeFilter = (skill) => !type || skill.type === type;

    const paidIn = (skill) => skill.cost?.resource ?? NO_COST;
    const costFilter = (skill) => !cost || paidIn(skill) === cost;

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
        [...data.skills.values()]
            .filter(typeFilter)
            .filter(costFilter)
            .filter(searchFilter)
            .sort(inSortOrder),
    );
</script>

<PageTitle name="Skills" />

<section>
    <header>Skills</header>

    <search>
        <input
            type="search"
            placeholder="Filter by name"
            bind:value={filter.text}
        />
    </search>

    <SkillList {skills} bind:sort bind:type bind:cost />
</section>
