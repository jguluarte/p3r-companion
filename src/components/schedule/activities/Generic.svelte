<script>
    import Tags from "./Tags.svelte";
    import Activity from "./Activity.svelte";
    import { sequence } from "./Steps.svelte";

    let   { activity, withTitle, children, ...rest } = $props();

    const { story, tags, activities } = $derived(activity);

    const details = $derived.by(() => {
        if (activity.answers && children)
            throw new Error(`"${activity.text}" has answers and children`);

        return activity.answers ? answers : children;
    });
</script>

{#snippet answers()}
    {@render sequence("Answers", activity.answers)}
{/snippet}

<activity class:story data-type={activity.type} {...rest}>
    <label>
        <input type="checkbox" />

        <text>
            {#if tags} <Tags {tags} /> {/if}

            {activity.text}

            {@render withTitle?.()}
        </text>
    </label>

    {@render details?.()}

    {#if activities?.length}
        <nested>
            {#each activities as subActivity}
                <Activity activity={subActivity} />
            {/each}
        </nested>
    {/if}
</activity>
