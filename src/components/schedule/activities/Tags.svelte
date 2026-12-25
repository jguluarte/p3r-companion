<script>
    import { ARCANA } from "@constants";

    let { activity, rankUp } = $props();

    const places = $derived([activity.location, activity.sub_location]);

    function familyOf(tag) {
        if (tag === "story") return "story";
        if (tag in ARCANA) return "arcana";
        if (places.includes(tag)) return "place";
        if (activity.flags.includes(tag)) return "flag";

        return "kind";
    }

    const tags = $derived(Object.groupBy(activity.tags, familyOf));
</script>

{#snippet family(name)}
    {#each tags[name] as tag}
        <tag class={name} data-type={tag}>{tag}</tag>{" "}
    {/each}
{/snippet}

<tags>
    {@render family("story")}
    {@render family("kind")}

    {#each tags.arcana as arcana}
        <arcana data-arcana={arcana}>{arcana}</arcana>{" "}
    {/each}

    {@render rankUp?.()}
    {@render family("place")}
    {@render family("flag")}
</tags>
