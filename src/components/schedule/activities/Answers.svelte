<script>
    let { answers } = $props();
</script>

<answers>
    <header>Answers</header>

    {#each answers as answer}
        <answer>{answer}</answer>
    {/each}
</answers>
