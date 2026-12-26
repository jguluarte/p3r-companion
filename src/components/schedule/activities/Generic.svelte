<script>
    import { page } from "$app/state";
    import { getContext } from "svelte";

    import Tags from "./Tags.svelte";
    import Steps from "./Steps.svelte";
    import Answers from "./Answers.svelte";
    import { CompletedFilter, leave } from "../completed-filter.svelte.js";

    let   { activity, withTitle, children, disabled, ...rest } = $props();

    const { game } = page.data;
    const completedFilter = getContext(CompletedFilter.key);
    const { story, tags, flags, steps, trophy } = $derived(activity);

    if (activity.answers && children)
        throw new Error(`"${activity.text}" has answers and children`);

    const details = $derived(activity.answers ? answers : children);
    const isCompleted = $derived(game.isCompleted(activity));

    // a line with its own box disabled is completed by the boxes under it
    const shouldShowDetails = $derived(!isCompleted || disabled);

    function onchange(event) {
        const isChecked = event.currentTarget?.checked;

        if (isChecked) completedFilter.delayHiding(activity);

        isChecked
            ? game.activities.complete(activity)
            : game.activities.uncomplete(activity);
    }
</script>

{#snippet answers()}
    <Answers answers={activity.answers} />
{/snippet}

<activity
    class={flags}
    class:story
    class:completed={isCompleted}
    data-type={activity.type}
    data-arcana={activity.arcana}
    out:leave
    {...rest}
>
    <label>
        <input type="checkbox" checked={isCompleted} {disabled} {onchange} />

        <text>
            {#if tags} <Tags {tags} /> {/if}

            <words>{activity.text}</words>

            {@render withTitle?.()}

            {#if trophy} <trophy>{trophy}</trophy> {/if}
        </text>
    </label>

    {#if shouldShowDetails}
        {@render details?.()}

        {#if steps} <Steps {steps} /> {/if}
    {/if}
</activity>
