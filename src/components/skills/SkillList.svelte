<script>
    import { SKILL_COLUMN, SORT } from "@constants";

    import SkillLink from "./SkillLink.svelte";

    let { skills, sort = $bindable(), nameFilter, typeFilter } = $props();

    const { ascending, descending } = SORT;

    const isSorted = (column) => sort.column === column;

    function sortBy(column) {
        const isAscending = isSorted(column) && sort.direction === ascending;

        sort = { column, direction: isAscending ? descending : ascending };
    }

    const ariaSort = (column) => (isSorted(column) ? sort.direction : null);
</script>

<skill-list role="table" aria-label="Skills">
    <list-head role="rowgroup">
        <filters role="row">
            <name role="cell">{@render nameFilter()}</name>
            <type role="cell">{@render typeFilter()}</type>
        </filters>

        <columns role="row">
            <name role="columnheader" aria-sort={ariaSort(SKILL_COLUMN.name)}>
                <button onclick={() => sortBy(SKILL_COLUMN.name)}>
                    Skill
                </button>
            </name>
            <type role="columnheader" aria-sort={ariaSort(SKILL_COLUMN.type)}>
                <button onclick={() => sortBy(SKILL_COLUMN.type)}>
                    Type
                </button>
            </type>
            <cost role="columnheader" aria-sort={ariaSort(SKILL_COLUMN.cost)}>
                <button onclick={() => sortBy(SKILL_COLUMN.cost)}>
                    Cost
                </button>
            </cost>
            <description role="columnheader">Description</description>
        </columns>

    </list-head>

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
