<script>
    import SkillRow from "@components/SkillRow.svelte";

    let { persona } = $props();
</script>

<skill-list>
    <h3>Skills</h3>

    <ul>
        {#each persona.skills as learned (learned.skill)}
            <SkillRow skill={learned.skill}>
                {#if persona.isInnate(learned)}
                    <innate>Innate</innate>
                {:else}
                    <level>Lv <b>{learned.level}</b></level>
                {/if}
            </SkillRow>
        {/each}

        {#if persona.theurgy}
            <SkillRow skill={persona.theurgy}>
                <theurgy>Theurgy</theurgy>
            </SkillRow>
        {/if}
    </ul>
</skill-list>
