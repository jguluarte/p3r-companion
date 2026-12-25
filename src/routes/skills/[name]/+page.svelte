<script>
    import { LOCALE } from "@constants";

    import PageTitle from "@components/PageTitle.svelte";
    import SkillType from "@components/skills/SkillType.svelte";
    import PersonaLink from "@components/personas/PersonaLink.svelte";
    import Registration from "@components/personas/Registration.svelte";

    let { data } = $props();

    const skill = $derived(data.skill);

    const levelLearned = (persona) => persona.levelFor(skill.name);
    const isRegistered = (persona) => data.game.compendium.has(persona);
    const isLearner = (persona) => levelLearned(persona) !== undefined;

    const byName = (a, b) => a.name.localeCompare(b.name, LOCALE);
    const byLevel = (a, b) => levelLearned(a) - levelLearned(b) || byName(a, b);

    const learners = $derived(
        [...data.personas.values()].filter(isLearner)
    );
    const filtered_learners = $derived(
        data.game.personas.filter(isLearner).sort(byLevel)
    );

    const hiddenCount = $derived(learners.length - filtered_learners.length);
    const learnerWord = (count) => count === 1 ? "learner" : "learners";
</script>

<PageTitle name={skill.name} />

<skill data-type={skill.type}>
    <header>
        <name>{skill.name}</name>
        <SkillType type={skill.type} />
        <cost>{skill.cost?.text}</cost>
    </header>

    <description>{skill.description}</description>
</skill>

{#if skill.isPartyMemberSkill}
    <used-by>
        <header>Used by</header>
        <party-member>A party member</party-member>
    </used-by>
{:else}
    <learners role="list" aria-label="Learned by">
        <header>Learned by</header>

        {#each filtered_learners as persona (persona.name)}
            <persona
                role="listitem"
                data-arcana={persona.arcana}
                data-registered={isRegistered(persona)}
            >
                <level>Lvl {levelLearned(persona)}</level>
                <name>
                    <Registration isRegistered={isRegistered(persona)} />
                    <PersonaLink {persona} />
                </name>
                <arcana>{persona.arcana}</arcana>
            </persona>
        {/each}

        {#if hiddenCount}
            <hidden>{hiddenCount} {learnerWord(hiddenCount)} hidden.</hidden>
        {/if}
    </learners>
{/if}
