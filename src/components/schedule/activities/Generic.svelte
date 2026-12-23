<script>
    import { SCHEDULE_TYPE } from "@constants";
    import Tags from "./Tags.svelte";
    import Activity from "./Activity.svelte";

    let   { activity, withTitle, ...rest } = $props();

    const { story, tags, activities } = $derived(activity);
</script>

<activity class:story data-type={activity.type} {...rest}>
    <label>
        <input type="checkbox" />

        <text>
            {#if tags} <Tags {tags} /> {/if}

            {activity.text}

            {@render withTitle?.()}
        </text>
    </label>

    {#if activities?.length}
        <nested>
            {#each activities as subActivity}
                <Activity activity={subActivity} />
            {/each}
        </nested>
    {/if}
</activity>
