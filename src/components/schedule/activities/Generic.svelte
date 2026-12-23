<script>
    import { page } from "$app/state";

    import Tags from "./Tags.svelte";
    import Activity from "./Activity.svelte";

    let   { activity, withTitle, ...rest } = $props();

    const { story, tags, activities } = $derived(activity);

    const game = $derived(page.data.game);

    const isCheckedOff = () => game.isCheckedOff(activity);

    function setCheckedOff(isChecked) {
        if (isChecked) game.checkOff(activity);
        else game.uncheck(activity);
    }
</script>

<activity class:story data-type={activity.type} {...rest}>
    <label>
        <input type="checkbox" bind:checked={isCheckedOff, setCheckedOff} />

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
