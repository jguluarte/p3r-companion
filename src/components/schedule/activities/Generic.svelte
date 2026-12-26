<script>
    import { page } from "$app/state";
    import { getContext } from "svelte";

    import Tags from "./Tags.svelte";
    import Steps from "./Steps.svelte";
    import Answers from "./Answers.svelte";
    import { CompletedFilter, leave } from "../completed-filter.svelte.js";

    let   { activity, rankUp, children, disabled, ...rest } = $props();

    const { game } = page.data;
    const completedFilter = getContext(CompletedFilter.key);
    const { story, tags, flags, steps, trophy } = $derived(activity);

    if (activity.answers && children)
        throw new Error(`"${activity.text}" has answers and children`);

    const details = $derived(activity.answers ? answers : children);
    const isCompleted = $derived(game.isCompleted(activity));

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
    data-type={activity.type}
    out:leave
    {...rest}
>
    <label>
        <input type="checkbox" checked={isCompleted} {disabled} {onchange} />

        <text>
            {activity.text}

            {#if trophy} <trophy>{trophy}</trophy> {/if}

            {#if tags} <Tags {activity} {rankUp} /> {/if}
        </text>
    </label>

    {@render details?.()}

    {#if steps} <Steps {steps} /> {/if}
</activity>
