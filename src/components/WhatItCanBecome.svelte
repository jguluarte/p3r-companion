<script module>
    export const title = "What it can become";
</script>

<script>
    import FusionList from "@components/FusionList.svelte";
    import PersonaLink from "@components/PersonaLink.svelte";

    let { persona, fusions } = $props();

    const lowestResultsFirst = (one, other) => {
        const byResultLevel = one.result.level - other.result.level;

        return byResultLevel || one.totalLevel - other.totalLevel;
    };

    const resultLevel = (fusion) => fusion.result.level;
</script>

<FusionList
    {title}
    fusions={fusions.toSorted(lowestResultsFirst)}
    levelOf={resultLevel}
>
    {#snippet names(fusion)}
        {#each fusion.partnersOf(persona) as partner (partner)}
            + <PersonaLink persona={partner} />
        {/each}

        → <PersonaLink persona={fusion.result} />
    {/snippet}
</FusionList>
