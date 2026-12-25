<script>
    let { skills, sort = $bindable() } = $props();

    const isSorted = (column) => sort.column === column;

    function sortBy(column) {
        const isAscending = isSorted(column) && sort.direction === "ascending";

        sort = { column, direction: isAscending ? "descending" : "ascending" };
    }

    const ariaSort = (column) => (isSorted(column) ? sort.direction : null);
</script>

<skill-list role="table" aria-label="Skills">
    <columns role="row">
        <name role="columnheader" aria-sort={ariaSort("name")}>
            <button onclick={() => sortBy("name")}>Skill</button>
        </name>
        <type role="columnheader" aria-sort={ariaSort("type")}>
            <button onclick={() => sortBy("type")}>Type</button>
        </type>
        <cost role="columnheader" aria-sort={ariaSort("cost")}>
            <button onclick={() => sortBy("cost")}>Cost</button>
        </cost>
        <description role="columnheader">Description</description>
    </columns>

    {#each skills as skill (skill.name)}
        <skill role="row" data-type={skill.type}>
            <name role="rowheader">{skill.name}</name>
            <type role="cell">{skill.type}</type>
            <cost role="cell">{skill.cost}</cost>
            <description role="cell">{skill.description}</description>
        </skill>
    {/each}

    {#if !skills.length}
        <none>None</none>
    {/if}
</skill-list>
