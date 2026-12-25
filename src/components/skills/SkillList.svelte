<script>
    import { SKILL_COLUMN, SKILL_TYPE, SORT } from "@constants";

    import SkillLink from "./SkillLink.svelte";

    let { skills, filter, sort = $bindable(), type = $bindable() } = $props();

    const { ascending, descending } = SORT;

    const skillTypes = Object.values(SKILL_TYPE);

    const isSorted = (column) => sort.column === column;

    function sortBy(column) {
        const isAscending = isSorted(column) && sort.direction === ascending;

        sort = { column, direction: isAscending ? descending : ascending };
    }

    const ariaSort = (column) => (isSorted(column) ? sort.direction : null);

    // happy-dom's :checked skips options, so a bound select can't be tested
    const chooseType = (event) => (type = event.target.value);

    const capitalized = (word) => word[0].toUpperCase() + word.slice(1);
</script>

<skill-list role="table" aria-label="Skills">
    <columns role="row">
        <name role="columnheader" aria-sort={ariaSort(SKILL_COLUMN.name)}>
            <button onclick={() => sortBy(SKILL_COLUMN.name)}>Skill</button>

            <input
                type="search"
                placeholder="Filter by name"
                bind:value={filter.text}
            />
        </name>

        <type role="columnheader" aria-sort={ariaSort(SKILL_COLUMN.type)}>
            <button onclick={() => sortBy(SKILL_COLUMN.type)}>Type</button>

            <select aria-label="Type" data-type={type} onchange={chooseType}>
                <option value="">All types</option>

                {#each skillTypes as skillType (skillType)}
                    <option value={skillType}>{capitalized(skillType)}</option>
                {/each}
            </select>
        </type>

        <cost role="columnheader" aria-sort={ariaSort(SKILL_COLUMN.cost)}>
            <button onclick={() => sortBy(SKILL_COLUMN.cost)}>Cost</button>
        </cost>

        <description role="columnheader">Description</description>
    </columns>

    {#each skills as skill (skill.name)}
        <skill role="row" data-type={skill.type}>
            <name role="rowheader"><SkillLink {skill} /></name>
            <type role="cell">{skill.type}</type>
            <cost role="cell">{skill.cost?.text}</cost>
            <description role="cell">{skill.description}</description>
        </skill>
    {/each}
</skill-list>

{#if !skills.length}
    <none>None</none>
{/if}
