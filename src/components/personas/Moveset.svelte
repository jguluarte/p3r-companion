<script>
    import { page } from "$app/state";
    import { MAX_LEVEL } from "@constants";

    import NewMove from "./NewMove.svelte";

    let { persona, copy } = $props();

    const { skills } = page.data;

    const { moveset } = $derived(persona);
    const moves = $derived(copy?.moves ?? moveset.knownAt(MAX_LEVEL));
</script>

{#snippet learned(name)}
    {#if moveset.innate.includes(name)}
        <innate>Innate</innate>
    {:else}
        <level>{persona.levelFor(name)}</level>
    {/if}
{/snippet}

{#snippet details(skill)}
    <name>{skill.name}</name>
    <type>{skill.type}</type>
    <cost>{skill.cost?.text}</cost>
    <description>{skill.description}</description>
{/snippet}

<moveset role="list" aria-label="Moves">
    <title>Moves</title>

    <columns>
        <level>Lvl</level>
        <name>Skill</name>
        <cost>Cost</cost>
        <description>Effect</description>
    </columns>

    {#each moves as name (name)}
        {const skill = $derived(skills.get(name))}

        <move role="listitem" data-type={skill.type}>
            {@render learned(name)}
            {@render details(skill)}

            {#if copy}
                <button
                    aria-label="Forget {name}"
                    onclick={() => copy.forget(name)}
                ></button>
            {/if}
        </move>
    {/each}

    {#if copy?.hasRoom}
        <NewMove {copy} {details} />
    {/if}
</moveset>
