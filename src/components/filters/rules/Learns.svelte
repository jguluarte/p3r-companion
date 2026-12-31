<script>
    import { page } from "$app/state";

    let { rule } = $props();

    const skill = $derived(page.data.skills.get(rule.skill));
</script>

<term>Learns</term>
<skill data-type={skill.type}>{skill.name}</skill>
