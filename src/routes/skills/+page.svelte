<script>
    import {
        SORT,
        LOCALE,
        RESOURCE,
        SKILL_TYPE,
        SKILL_COLUMN,
    } from "@constants";

    import PageTitle from "@components/PageTitle.svelte";
    import SkillList from "@components/skills/SkillList.svelte";
    import { NameFilter } from "@components/name-filter.svelte.js";

    let { data } = $props();

    let type = $state("");
    let sort = $state({ column: SKILL_COLUMN.name, direction: SORT.ascending });

    const filter = new NameFilter();
    const searchFilter = (skill) => filter.matchesAny(skill);

    // happy-dom's :checked skips options, so a bound select can't be tested
    const chooseType = (event) => (type = event.target.value);
    const typeFilter = (skill) => !type || skill.type === type;

    // Keeps the search, type and sort when the browser's back or forward
    // returns to this page, since the page's component is recreated on each
    // visit.
    export const snapshot = {
        capture: () => ({ text: filter.text, type, sort }),
        restore: (saved) => {
            filter.text = saved.text;
            type = saved.type;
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
        [...data.skills.values()]
            .filter(typeFilter)
            .filter(searchFilter)
            .sort(inSortOrder),
    );
</script>

<PageTitle name="Skills" />

<section>
    <header>Skills</header>

    <SkillList {skills} bind:sort>
        {#snippet search()}
            <search-field>
                <input
                    type="search"
                    placeholder="Filter by name"
                    bind:value={filter.text}
                />
            </search-field>

            <dropdown>
                <select aria-label="Type" value={type} onchange={chooseType}>
                    <option value="">All types</option>

                    {#each skillTypes as skillType (skillType)}
                        <option value={skillType}>{skillType}</option>
                    {/each}
                </select>
            </dropdown>
        {/snippet}
    </SkillList>
</section>
