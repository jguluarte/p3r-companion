<script>
    import { page } from "$app/state";
    import { getContext } from "svelte";
    import { ACTIVITY_TYPES } from "@constants";

    import Tags from "./Tags.svelte";
    import Steps from "./Steps.svelte";
    import Answers from "./Answers.svelte";
    import { CompletedFilter, collapse } from "../completed-filter.svelte.js";

    let {
        activity,
        withTitle,
        control,
        children,
        disabled,
        ...rest
    } = $props();

    const { game } = page.data;
    const completedFilter = getContext(CompletedFilter.key);
    const { story, arcana, flags, steps, trophy } = $derived(activity);

    const bondTag = $derived.by(() => {
        if (game.hasBond(arcana)) return arcana;
        if (activity.hasRankUp) return ACTIVITY_TYPES.SOCIAL;

        return null;
    });
    const tags = $derived(
        activity.tags
            .map((tag) => (tag === arcana ? bondTag : tag))
            .filter(Boolean),
    );

    // svelte-ignore state_referenced_locally
    if (activity.answers && children)
        throw new Error(`"${activity.text}" has answers and children`);

    const details = $derived(activity.answers ? answers : children);
    const isCompleted = $derived(game.isCompleted(activity));
    const isDelayed = $derived(completedFilter.isDelayed(activity));

    // an activity with its own box disabled is completed by the boxes under it
    const shouldShowDetails = $derived(!isCompleted || isDelayed || disabled);

    function onchange(event) {
        const isChecked = event.currentTarget?.checked;

        if (isChecked) completedFilter.startDelay(activity);

        isChecked
            ? game.activities.complete(activity)
            : game.activities.uncomplete(activity);
    }
</script>

{#snippet answers()}
    <Answers {activity} />
{/snippet}

<activity
    class={[
        flags,
        story && "story",
        isCompleted && !isDelayed && "completed",
    ]}
    data-type={activity.type}
    data-arcana={activity.arcana}
    out:collapse
    {...rest}
>
    <label>
        <input type="checkbox" checked={isCompleted} {disabled} {onchange} />

        <text>
            {#if tags} <Tags {tags} /> {/if}

            <header>{activity.text}</header>

            {@render withTitle?.()}

            {#if trophy} <trophy>{trophy}</trophy> {/if}
        </text>
    </label>

    {@render control?.()}

    {#if shouldShowDetails}
        {@render details?.()}

        {#if steps} <Steps {steps} /> {/if}
    {/if}
</activity>
