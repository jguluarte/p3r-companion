<script>
    import PageTitle from "@components/PageTitle.svelte";
    import SkillDetails from "@components/skills/SkillDetails.svelte";
    import { NameFilter } from "@components/name-filter.svelte.js";

    let { data } = $props();

    const filter = new NameFilter();

    const matches = (skill) => filter.matchesAny(skill);

    const skills = $derived([...data.skills.values()].filter(matches));
</script>

<PageTitle name="Skills" />

<section>
    <header>Skills</header>

    <input
        type="search"
        placeholder="Filter by name"
        bind:value={filter.text}
    />

    {#if skills.length}
        <skill-list role="list" aria-label="Skills">
            {#each skills as skill (skill.name)}
                <skill role="listitem" data-type={skill.type}>
                    <SkillDetails {skill} />
                </skill>
            {/each}
        </skill-list>
    {:else}
        <none>None</none>
    {/if}
</section>
