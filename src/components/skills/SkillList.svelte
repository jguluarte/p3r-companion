<script>
    import { SKILL_COLUMN } from "@constants";

    import SkillLink from "./SkillLink.svelte";
    import SortOrder from "@components/columns/SortOrder.svelte";
    import ColumnHead from "@components/columns/ColumnHead.svelte";
    import ColumnValues from "@components/columns/ColumnValues.svelte";

    let { skills, searched, filters, sort = $bindable(), search } = $props();

    const isSorted = (column) => sort.column === column;

    const ariaSort = (column) => (isSorted(column) ? sort.direction : null);
</script>

<skill-list role="table" aria-label="Skills">
    <columns role="row">
        <name role="columnheader" aria-sort={ariaSort(SKILL_COLUMN.name)}>
            <ColumnHead title="Skill" filter={filters.name}>
                <SortOrder column={SKILL_COLUMN.name} bind:sort />
            </ColumnHead>
        </name>

        <type role="columnheader" aria-sort={ariaSort(SKILL_COLUMN.type)}>
            <ColumnHead title="Type" filter={filters.type}>
                <SortOrder column={SKILL_COLUMN.type} bind:sort />

                <ColumnValues
                    filter={filters.type}
                    values={filters.type.values(searched)}
                >
                    {#snippet label(type)}
                        <type data-type={type}>{type}</type>
                    {/snippet}
                </ColumnValues>
            </ColumnHead>
        </type>

        <cost role="columnheader" aria-sort={ariaSort(SKILL_COLUMN.cost)}>
            <ColumnHead title="Cost" filter={filters.cost}>
                <SortOrder column={SKILL_COLUMN.cost} bind:sort />

                <ColumnValues
                    filter={filters.cost}
                    values={filters.cost.values(searched)}
                >
                    {#snippet label(resource)}
                        <resource>{resource}</resource>
                    {/snippet}
                </ColumnValues>
            </ColumnHead>
        </cost>

        <description role="columnheader">Description</description>
    </columns>

    {#if search}
        <search role="row">
            <filters role="cell">
                {@render search()}
            </filters>
        </search>
    {/if}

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
