<script>
    import { LOCALE } from "@constants";
    import { afterNavigate } from "$app/navigation";

    import PageTitle from "@components/PageTitle.svelte";
    import SmallScreenTitle from "@components/SmallScreenTitle.svelte";
    import PersonaLink from "@components/personas/PersonaLink.svelte";
    import CompendiumCard from "@components/personas/CompendiumCard.svelte";

    let { data } = $props();

    let shouldShowHidden = $state(false);

    const showHidden = () => (shouldShowHidden = true);

    afterNavigate(() => (shouldShowHidden = false));

    const skill = $derived(data.skill);

    const levelLearned = (persona) => persona.levelFor(skill.name);
    const isLearner = (persona) => levelLearned(persona) !== undefined;

    const byName = (a, b) => a.name.localeCompare(b.name, LOCALE);
    const byLevel = (a, b) => levelLearned(a) - levelLearned(b) || byName(a, b);

    const personas = $derived(
        shouldShowHidden ? [...data.personas.values()] : data.game.personas
    );
    const learners = $derived(
        [...data.personas.values()].filter(isLearner)
    );
    const filtered_learners = $derived(
        personas.filter(isLearner).sort(byLevel)
    );

    const hiddenCount = $derived(learners.length - filtered_learners.length);
    const learnerWord = (count) => count === 1 ? "learner" : "learners";

    const prerequisites = $derived(
        skill.prerequisites.personas?.map((name) => data.personas.get(name))
    );
</script>

{#snippet renderPersona(persona, level)}
    <persona role="listitem" data-arcana={persona.arcana}>
        <level>Lvl {level}</level>
        <CompendiumCard {persona} />
        <name><PersonaLink {persona} /></name>
        <arcana>{persona.arcana}</arcana>
    </persona>
{/snippet}

<PageTitle name={skill.name} />

<skill data-type={skill.type}>
    <header>
        <SmallScreenTitle name={skill.name} />
        <type>{skill.type}</type>

        {#if skill.cost}
            <cost>
                <term>Cost</term>
                {skill.cost.text}
            </cost>
        {/if}
    </header>

    <description>{skill.description}</description>
</skill>

{#if prerequisites}
    <prerequisites role="list" aria-label="Unlocked by">
        <header>Unlocked by</header>

        {#each prerequisites as persona (persona.name)}
            {@render renderPersona(persona, persona.level)}
        {/each}
    </prerequisites>
{:else}
    <learners role="list" aria-label="Learned by">
        <header>Learned by</header>

        {#each filtered_learners as persona (persona.name)}
            {@render renderPersona(persona, levelLearned(persona))}
        {/each}

        {#if hiddenCount}
            <hidden>
                <button onclick={showHidden}>
                    {hiddenCount} {learnerWord(hiddenCount)} hidden.
                </button>
            </hidden>
        {/if}
    </learners>
{/if}
