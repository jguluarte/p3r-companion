<script>
    import Stat from "./Stat.svelte";

    let { activity } = $props();
</script>

<Stat {activity}>
    <answers>
        <header>Answers</header>

        {#each activity.answer_branches as branch, index}
            {#if index > 0}
                <or>or</or>
            {/if}

            <branch>
                {#each branch as answer, position (position)}
                    <answer>{answer}</answer>
                {/each}
            </branch>
        {/each}
    </answers>
</Stat>
