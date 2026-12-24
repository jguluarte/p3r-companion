<script>
    import SocialBond from "./SocialBond.svelte";

    let { arcanas, rankOf } = $props();
</script>

{#if arcanas.length}
    <social-bond-list>
        {#each arcanas as arcana (arcana.name)}
            <SocialBond {arcana} rank={rankOf(arcana)} />
        {/each}
    </social-bond-list>
{:else}
    <p>
        Keep playing to unlock your first social bond!
    </p>
{/if}
