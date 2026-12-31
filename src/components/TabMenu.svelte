<script>
    import { afterNavigate } from "$app/navigation";

    let { tabs, hamburgerWidth = $bindable() } = $props();

    const id = $props.id();

    let menu;

    afterNavigate(() => menu.hidePopover());
</script>

<button
    aria-label="More sections"
    popovertarget={id}
    hidden={tabs.length === 0}
    bind:offsetWidth={hamburgerWidth}
></button>

<menu {id} popover="auto" bind:this={menu}>
    {#each tabs as tab (tab.route)}
        <li><a href="#{tab.route}">{tab.name}</a></li>
    {/each}
</menu>
