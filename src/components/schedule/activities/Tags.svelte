<script>
    import { ARCANA, FLAG } from "@constants";

    let { activity, rank } = $props();

    // the flags that warn, each drawn on a plate
    const signals = [FLAG.missable, FLAG.deadline, FLAG.warning, FLAG.money];

    const places = $derived(
        [activity.location, activity.sub_location].filter(Boolean)
    );

    // a request's or a linked episode's number, as its activity writes it
    const isNumber = (tag) => tag.startsWith("#");

    function familyOf(tag) {
        if (tag in ARCANA) return "arcana";
        if (places.includes(tag)) return "place";
        if (signals.includes(tag)) return "signal";
        if (activity.flags.includes(tag)) return "flag";
        if (isNumber(tag)) return "number";

        return "kind";
    }

    const tags = $derived(Object.groupBy(activity.tags, familyOf));
</script>

<tags>
    {#each tags.signal as flag}
        <signal data-flag={flag}>{flag}</signal>{" "}
    {/each}

    {#each tags.kind as kind}
        <kind data-type={kind}>{kind}</kind>{" "}
    {/each}

    {#each tags.arcana as arcana}
        <arcana data-arcana={arcana}>{arcana}</arcana>{" "}
    {/each}

    {@render rank?.()}

    {#if tags.place}
        <place data-place={activity.location}>
            {#each tags.place as name}
                <name>{name}</name>{" "}
            {/each}
        </place>
    {/if}

    {#each tags.number as number}
        <number>{number}</number>{" "}
    {/each}

    {#each tags.flag as flag}
        <flag>{flag}</flag>{" "}
    {/each}
</tags>
