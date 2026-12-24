<script>
    import SocialBond from "./SocialBond.svelte";

    let { socialBonds } = $props();
</script>

{#if socialBonds.length}
    <social-bond-list>
        {#each socialBonds as bond (bond.arcana.name)}
            <SocialBond {bond} />
        {/each}
    </social-bond-list>
{:else}
    <p>
        Keep playing to unlock your first social bond!
    </p>
{/if}
