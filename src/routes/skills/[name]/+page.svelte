<script>
    import { LOCALE } from "@constants";

    import PageTitle from "@components/PageTitle.svelte";
    import PersonaLink from "@components/personas/PersonaLink.svelte";

    let { data } = $props();

    const skill = $derived(data.skill);

    const levelLearned = (persona) => persona.levelFor(skill.name);
    const isLearner = (persona) => levelLearned(persona) !== undefined;

    const byName = (a, b) => a.name.localeCompare(b.name, LOCALE);
    const byLevel = (a, b) => levelLearned(a) - levelLearned(b) || byName(a, b);

    const learners = $derived(
        data.game.personas.filter(isLearner).sort(byLevel)
    );
</script>

<PageTitle name={skill.name} />

<skill data-type={skill.type}>
    <header>
        <name>{skill.name}</name>
        <type>{skill.type}</type>
        <cost>{skill.cost?.text}</cost>
    </header>

    <description>{skill.description}</description>
</skill>

<learners role="list" aria-label="Learned by">
    <header>Learned by</header>

    {#each learners as persona (persona.name)}
        <persona role="listitem" data-arcana={persona.arcana}>
            <level>Lvl {levelLearned(persona)}</level>
            <name><PersonaLink {persona} /></name>
        </persona>
    {/each}

    {#if !learners.length}
        <none>None</none>
    {/if}
</learners>
