<script>
    import { page } from "$app/state";
    import { MAX_LEVEL, MAX_STAT, MIN_STAT } from "@constants";

    import AddMove from "./AddMove.svelte";

    let { copy } = $props();

    const { skills } = page.data;

    const persona = $derived(copy.persona);
    const isLevelDefault = $derived(copy.level === persona.level);

    const acronym = (stat) => stat.slice(0, 2);
    const isDefault = (stat, value) => value === persona.stats.get(stat);
    const isInherited = (move) => persona.levelFor(move) === undefined;

    const lowerLevel = () => (copy.level -= 1);
    const raiseLevel = () => (copy.level += 1);
</script>

<!-- iOS Safari shows no pressed button without a touch listener -->
<enter-copy ontouchstart={() => {}}>
    <level role="group" aria-label="Level">
        <acronym>Lv</acronym>

        <button
            aria-label="Lower its level"
            disabled={isLevelDefault}
            onclick={lowerLevel}
        ></button>

        <value class={[isLevelDefault && "default"]}>{copy.level}</value>

        <button
            aria-label="Raise its level"
            disabled={copy.level === MAX_LEVEL}
            onclick={raiseLevel}
        ></button>
    </level>

    {#each copy.stats as [stat, value] (stat)}
        <attribute role="group" aria-label={stat}>
            <acronym>{acronym(stat)}</acronym>

            <button
                aria-label="Lower {stat}"
                disabled={value === MIN_STAT}
                onclick={() => copy.stats.set(stat, value - 1)}
            ></button>

            <value class={[isDefault(stat, value) && "default"]}>{value}</value>

            <button
                aria-label="Raise {stat}"
                disabled={value === MAX_STAT}
                onclick={() => copy.stats.set(stat, value + 1)}
            ></button>
        </attribute>
    {/each}

    {#each copy.moves as move (move)}
        {const skill = $derived(skills.get(move))}

        <move class={[isInherited(move) && "inherited"]} data-type={skill.type}>
            <name>{move}</name>

            <button
                aria-label="Take off {move}"
                onclick={() => copy.forget(move)}
            ></button>
        </move>
    {/each}

    {#if copy.hasFreeSlot}
        <AddMove {copy} />
    {/if}
</enter-copy>
