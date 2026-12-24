<script>
    import Stat from "./Stat.svelte";

    let { activity } = $props();
</script>

<Stat {activity}>
    <answers>
        <header>Answers</header>

        {#each activity.answer_branches as branch}
            <branch>
                {#each branch as answer}
                    <answer>{answer}</answer>
                {/each}
            </branch>
        {/each}
    </answers>
</Stat>
