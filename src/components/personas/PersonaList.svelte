<script>
    import { page } from "$app/state";

    import Element from "./Element.svelte";
    import Persona from "./PersonaListEntry.svelte";
    import ColumnHead from "@components/columns/ColumnHead.svelte";
    import LevelRange from "@components/columns/LevelRange.svelte";
    import ColumnValues from "@components/columns/ColumnValues.svelte";
    import LearnedSkills from "@components/columns/LearnedSkills.svelte";
    import { PersonaFilters } from "@components/column-filters.svelte.js";

    let {
        personas,
        searched = personas,
        filters = new PersonaFilters(page.data),
        search,
        hidden,
    } = $props();

    const learned = $derived([...filters.learns.chosen]);
</script>

<persona-list>
    <columns>
        <level>
            <ColumnHead title="Lvl" filter={filters.level}>
                <LevelRange filter={filters.level} />
            </ColumnHead>
        </level>

        <heading>Persona</heading>

        <arcana>
            <ColumnHead title="Arcana" filter={filters.arcana}>
                <ColumnValues
                    filter={filters.arcana}
                    values={filters.arcana.values(searched)}
                >
                    {#snippet label(arcana)}
                        <arcana data-arcana={arcana}>{arcana}</arcana>
                    {/snippet}
                </ColumnValues>
            </ColumnHead>
        </arcana>

        <learns>
            <ColumnHead title="Learns" filter={filters.learns}>
                <LearnedSkills
                    filter={filters.learns}
                    skills={filters.learns.values(searched)}
                />
            </ColumnHead>
        </learns>

        <elemental-affinities>
            {#each filters.affinities as [element, filter] (element)}
                <element data-element={element} title={element}>
                    <ColumnHead title={element} {filter}>
                        <ColumnValues {filter} values={filter.values(searched)}>
                            {#snippet label(affinity)}
                                <Element {element} {affinity} />
                            {/snippet}
                        </ColumnValues>
                    </ColumnHead>
                </element>
            {/each}
        </elemental-affinities>
    </columns>

    {#if search}
        <search>
            {@render search()}
        </search>
    {/if}

    {#each personas as persona (persona.name)}
        <Persona {persona} {learned} />
    {:else}
        <none>None</none>
    {/each}

    {@render hidden?.()}
</persona-list>
