<script>
    let { answers } = $props();
</script>

<answers>
    <header>Answers</header>

    {#each answers as alternative}
        <alternative>
            {#each alternative as answer}
                <answer>{answer}</answer>
            {/each}
        </alternative>
    {/each}
</answers>
