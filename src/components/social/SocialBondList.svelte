<script>
    import SocialBond from "./SocialBond.svelte";

    let { formed } = $props();
</script>

{#if formed.length}
    <social-bond-list>
        {#each formed as arcana (arcana.name)}
            <SocialBond {arcana} />
        {/each}
    </social-bond-list>
{:else}
    <p>
        Keep playing to unlock your first social bond!
    </p>
{/if}
