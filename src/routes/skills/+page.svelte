<script>
    import { LOCALE, SKILL_TYPE } from "@constants";

    import PageTitle from "@components/PageTitle.svelte";
    import SkillList from "@components/skills/SkillList.svelte";

    let { data } = $props();

    let search = $state("");
    let type = $state("");
    let sort = $state({ column: "name", direction: "ascending" });

    const skillTypes = Object.values(SKILL_TYPE);

    const searchedText = (skill) => [skill.name];

    function searchFilter(skill) {
        const query = search.trim().toLowerCase();
        const holdsQuery = (text) => text.toLowerCase().includes(query);

        return searchedText(skill).some(holdsQuery);
    }

    const chooseType = (event) => (type = event.target.value);
    const typeFilter = (skill) => !type || skill.type === type;

    const numeric = new Intl.Collator(LOCALE, { numeric: true });

    const byColumn = {
        name: (a, b) => a.name.localeCompare(b.name, LOCALE),
        type: (a, b) => skillTypes.indexOf(a.type) - skillTypes.indexOf(b.type),
        cost: (a, b) => numeric.compare(a.cost ?? "", b.cost ?? ""),
    };

    function inSortOrder(a, b) {
        const compared = byColumn[sort.column](a, b);
        const isReversed = sort.direction === "descending";

        return (isReversed ? -compared : compared) || byColumn.name(a, b);
    }

    const skills = $derived(
        [...data.skills.values()]
            .filter(typeFilter)
            .filter(searchFilter)
            .sort(inSortOrder),
    );
</script>

<PageTitle name="Skills" />

<section>
    <header>Skills</header>

    <search>
        <input type="search" placeholder="Filter by name" bind:value={search} />

        <select aria-label="Type" onchange={chooseType}>
            <option value="">All types</option>

            {#each skillTypes as skillType (skillType)}
                <option value={skillType}>{skillType}</option>
            {/each}
        </select>
    </search>

    <SkillList {skills} bind:sort />
</section>
