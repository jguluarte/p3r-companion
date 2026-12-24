<script>
    import { SvelteSet } from "svelte/reactivity";

    import Compendium from "./Compendium.svelte";
    import StatSpread from "./StatSpread.svelte";
    import ElementalAffinities from "./ElementalAffinities.svelte";

    let { persona, stamps } = $props();

    const sections = ["affinities", "stats", "skills", "fusions"];
    const inView = new SvelteSet();

    // a section's last lines under the headers don't put it in view, nor
    // does its title at the foot of the screen
    const middleOfScreen = { rootMargin: "-35% 0px -15% 0px" };

    function trackInView(section) {
        const observer = new IntersectionObserver(([{ isIntersecting }]) => {
            isIntersecting ? inView.add(section.id) : inView.delete(section.id);
        }, middleOfScreen);

        observer.observe(section);

        return () => observer.disconnect();
    }

    const jumpTo = (section) => {
        document.getElementById(section).scrollIntoView({ behavior: "smooth" });
    };
</script>

<persona-detail data-arcana={persona.arcana.name} data-stamps={stamps}>
    <header>
        <registered>
            <label>
                <Compendium {persona} aria-label="{persona.name} registered" />
            </label>
        </registered>

        <name>{persona.name}</name>
        <arcana>{persona.arcana.name}</arcana>
        <level>Lvl <value>{persona.level}</value></level>
    </header>

    <contents role="navigation" aria-label="On this page">
        {#each sections as section (section)}
            <button
                class:in-view={ inView.has(section) }
                onclick={() => jumpTo(section)}
            >
                {section}
            </button>
        {/each}
    </contents>

    <sections>
        <affinities id="affinities" {@attach trackInView}>
            <title>Affinities</title>

            <ElementalAffinities {persona} />
        </affinities>

        <stats id="stats" {@attach trackInView}>
            <title>Stats</title>

            <StatSpread {persona} />
        </stats>

        <skills id="skills" {@attach trackInView}>
            <title>Skills</title>

            {#each persona.skills as [skill, level] (skill)}
                <move>
                    {#if persona.isInnate(skill)}
                        <innate>Innate</innate>
                    {:else}
                        <level>Lvl <value>{level}</value></level>
                    {/if}

                    <name>{skill}</name>
                </move>
            {/each}
        </skills>

        <fusions id="fusions" {@attach trackInView}>
            <title>Fusions</title>

            <note>The app holds no fusion recipes yet.</note>
        </fusions>
    </sections>
</persona-detail>
