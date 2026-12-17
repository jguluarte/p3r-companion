<script>
    let { skill, children } = $props();
</script>

<li>
    {@render children()}

    <skill>
        <b>{skill.name}</b>

        {#if !skill.inheritable}
            <tag>Not passed on</tag>
        {/if}

        <small>
            <type>{skill.type}</type>
            {#if skill.cost}· {skill.cost}{/if}
            · {skill.effect ?? "Not in the sources"}
        </small>
    </skill>
</li>
