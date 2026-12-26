<script>
    import { page } from "$app/state";

    let { activity } = $props();

    const { game } = page.data;

    function onchange(event, answer) {
        const { checked } = event.currentTarget;

        checked ? game.answers.give(answer) : game.answers.ungive(answer);
    }
</script>

<answers role="group" aria-label="Answers for {activity.text}">
    <header>Answers</header>

    {#each activity.answers as answer (answer.id)}
        <answer>
            <label>
                <input
                    type="checkbox"
                    checked={game.answers.isGiven(answer)}
                    onchange={(event) => onchange(event, answer)}
                />

                <text>{answer.text}</text>
            </label>
        </answer>
    {/each}
</answers>
