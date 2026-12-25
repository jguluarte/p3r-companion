<script>
    import {
        SORT,
        NO_COST,
        RESOURCE,
        SKILL_TYPE,
        SKILL_COLUMN,
    } from "@constants";

    let {
        skills,
        sort = $bindable(),
        type = $bindable(),
        cost = $bindable(),
    } = $props();

    const { ascending, descending } = SORT;

    const isSorted = (column) => sort.column === column;

    function sortBy(column) {
        const isAscending = isSorted(column) && sort.direction === ascending;

        sort = { column, direction: isAscending ? descending : ascending };
    }

    const ariaSort = (column) => (isSorted(column) ? sort.direction : null);

    const skillTypes = Object.values(SKILL_TYPE);
    const resources = Object.values(RESOURCE);

    // happy-dom's :checked skips options, so a bound select can't be tested
    const chooseType = (event) => (type = event.target.value);
    const chooseCost = (event) => (cost = event.target.value);
</script>

<skill-list role="table" aria-label="Skills">
    <columns role="row">
        <name role="columnheader" aria-sort={ariaSort(SKILL_COLUMN.name)}>
            <button onclick={() => sortBy(SKILL_COLUMN.name)}>Skill</button>
        </name>
        <type
            role="columnheader"
            aria-label="Type"
            aria-sort={ariaSort(SKILL_COLUMN.type)}
            class:filtered={type}
        >
            <button onclick={() => sortBy(SKILL_COLUMN.type)}>Type</button>

            <select aria-label="Filter by type" onchange={chooseType}>
                <option value="">All types</option>

                {#each skillTypes as skillType (skillType)}
                    <option value={skillType}>{skillType.toUpperCase()}</option>
                {/each}
            </select>
        </type>
        <cost
            role="columnheader"
            aria-label="Cost"
            aria-sort={ariaSort(SKILL_COLUMN.cost)}
            class:filtered={cost}
        >
            <button onclick={() => sortBy(SKILL_COLUMN.cost)}>Cost</button>

            <select aria-label="Filter by cost" onchange={chooseCost}>
                <option value="">All costs</option>

                {#each resources as resource (resource)}
                    <option value={resource}>{resource.toUpperCase()}</option>
                {/each}

                <option value={NO_COST}>No cost</option>
            </select>
        </cost>
        <description role="columnheader">Description</description>
    </columns>

    {#each skills as skill (skill.name)}
        <skill role="row" data-type={skill.type}>
            <name role="rowheader">{skill.name}</name>
            <type role="cell">{skill.type}</type>
            <cost role="cell">{skill.cost?.text}</cost>
            <description role="cell">{skill.description}</description>
        </skill>
    {/each}
</skill-list>

{#if !skills.length}
    <none>None</none>
{/if}
