<script>
    import { page } from "$app/state";

    import Tags from "./Tags.svelte";
    import Steps from "./Steps.svelte";
    import Answers from "./Answers.svelte";

    let   { activity, withTitle, children, ...rest } = $props();

    const { game } = page.data;
    const { story, tags, flags, steps, trophy } = $derived(activity);

    if (activity.answers && children)
        throw new Error(`"${activity.text}" has answers and children`);

    const { location, sub_location } = $derived(activity);
    const places = $derived([location, sub_location].filter(Boolean));
    const details = $derived(activity.answers ? answers : children);
    const isCompleted = $derived(game.activities.isCompleted(activity));

    function onchange(event) {
        event.currentTarget?.checked
            ? game.activities.complete(activity)
            : game.activities.uncomplete(activity);
    }
</script>

{#snippet answers()}
    <Answers answers={activity.answers} />
{/snippet}

<activity class={flags} class:story data-type={activity.type} {...rest}>
    <label>
        <input type="checkbox" checked={isCompleted} {onchange} />

        {#if tags} <Tags {tags} {places} /> {/if}

        <text>
            {activity.text}

            {@render withTitle?.()}

            {#if trophy} <trophy>{trophy}</trophy> {/if}
        </text>
    </label>

    {@render details?.()}

    {#if steps} <Steps {steps} /> {/if}
</activity>
