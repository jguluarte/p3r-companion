<script>
    import { page } from "$app/state";

    import Tags from "./Tags.svelte";
    import Steps from "./Steps.svelte";
    import Answers from "./Answers.svelte";

    let   { activity, withTitle, children, ...rest } = $props();

    const { game } = page.data;
    const { story, tags, steps, trophy } = $derived(activity);

    if (activity.answers && children)
        throw new Error(`"${activity.text}" has answers and children`);

    const details = $derived(activity.answers ? answers : children);
    const isCompleted = $derived(game.activities.isCompleted(activity));

    function onchange(event) {
        const { checked } = event.currentTarget;

        checked
            ? game.activities.complete(activity)
            : game.activities.uncomplete(activity);
    }
</script>

{#snippet answers()}
    <Answers answers={activity.answers} />
{/snippet}

<activity class:story data-type={activity.type} {...rest}>
    <label>
        <input type="checkbox" checked={isCompleted} {onchange} />

        <text>
            {#if tags} <Tags {tags} /> {/if}

            {activity.text}

            {@render withTitle?.()}

            {#if trophy} <trophy>Trophy: {trophy}</trophy> {/if}
        </text>
    </label>

    {@render details?.()}

    {#if steps} <Steps {steps} /> {/if}
</activity>
