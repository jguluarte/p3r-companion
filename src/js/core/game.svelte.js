import { SaveFile } from "./storage.svelte.js";
import { everyDLC, dlcWithId } from "@js/dlc/dlc.js";
import { NormalFusion } from "@js/fusion/fusion.js";
import { MAX_LEVEL } from "@constants";

const byArcana = ({ arcana }) => arcana;

export class Game {
    #currentActivity;

    #saveFile;
    #rankUpsByArcana;
    #unlocked;

    constructor({
        personas = [],
        arcana = [],
        skills = [],
        arcanaChart,
        bondRankUps,
        schedule,
        saveFile = new SaveFile(),
    } = {}) {
        this.allDLC = everyDLC();
        this.#rankUpsByArcana = Map.groupBy(bondRankUps ?? [], byArcana);
        this.compendium = saveFile.compendium;
        this.activities = saveFile.activities;
        this.answers = saveFile.answers;
        this.dlc = saveFile.dlc;
        this.settings = saveFile.settings;
        this.#saveFile = saveFile;

        this.#unlocked = $derived(personas.filter(this.#isUnlocked));
        this.personas = $derived(this.#unlocked.filter(this.#isWithinLevel));

        this.skills = $derived(skills.filter(this.#hasSkillPrerequisites));

        this.socialBonds = $derived(arcana.filter((a) => this.hasBond(a.name)));

        this.compendium.setUpFusion(
            new NormalFusion(arcanaChart),
            () => this.#unlocked,
        );

        this.#currentActivity = $derived(
            schedule.find((a) => !this.isCompleted(a)) ?? schedule.at(-1),
        );
    }

    bond(arcana) {
        const rankUps = this.#rankUpsByArcana.get(arcana) ?? [];

        return this.activities.bondRank(rankUps);
    }

    hasBond = (a) => this.bond(a) || this.settings.spoilers.shouldShowAllSocial;

    hasDLC = (id) => this.dlc.has(dlcWithId(id));

    hasCompletedActivity = (ids) => {
        const log = this.activities.ids;

        return ids.every((id) => log.includes(id));
    };

    checkBonds = (ranks) => {
        const isReached = ([arcana, rank]) => this.bond(arcana) >= rank;

        return Object.entries(ranks).every(isReached);
    };

    hasReachedLevel = (level) => {
        return level <= (this.settings.playerLevel ?? MAX_LEVEL);
    };

    #meets = {
        level: this.hasReachedLevel,
        dlc: this.hasDLC,
        activity: this.hasCompletedActivity,
        bonds: this.checkBonds,
        personas: (names) => this.compendium.hasEvery(names),
    };

    hasMetPrerequisites = ({ prerequisites }) => {
        const isMet = ([type, need]) => this.#meets[type](need);

        return Object.entries(prerequisites).every(isMet);
    };

    unmetPrerequisites = (persona) => {
        const isUnmet = ([type, need]) => !this.#meets[type](need);
        const unmet = Object.entries(persona.prerequisites).filter(isUnmet);

        return Object.fromEntries(unmet);
    };

    isCompleted = (activity) => {
        const { personas } = activity;

        if (personas) return this.compendium.hasEvery(personas);

        return this.activities.isCompleted(activity);
    };

    hasReached = (activity) => !activity.isAfter(this.#currentActivity);

    hasEveryPersona = (personas) =>
        personas.every((persona) => this.personas.includes(persona));

    #isUnlocked = (persona) => {
        const { shouldShowAllPersonas } = this.settings.spoilers;

        if (shouldShowAllPersonas) return this.#hasRequiredDLC(persona);
        if (persona.isDLC) return this.#hasRequiredDLC(persona);

        const { level, ...unlocks } = persona.prerequisites;

        return this.hasMetPrerequisites({ prerequisites: unlocks });
    };

    #isWithinLevel = ({ prerequisites: { level } }) => {
        if (this.settings.spoilers.shouldShowAllPersonas) return true;

        return !level || this.hasReachedLevel(level);
    };

    #hasSkillPrerequisites = (skill) => {
        if (this.settings.spoilers.shouldShowAllPersonas) return true;

        return this.hasMetPrerequisites(skill);
    };

    #hasRequiredDLC = (persona) => {
        if (this.settings.spoilers.shouldShowDLCPersonas) return true;

        return !persona.isDLC || this.hasDLC(persona.prerequisites.dlc);
    };

    get date() {
        return this.#currentActivity.date;
    }

    get timeOfDay() {
        return this.#currentActivity.time;
    }

    get lastSaved() {
        return this.#saveFile.lastSaved;
    }

    get hasEveryDLC() {
        return this.allDLC.every((dlc) => this.dlc.has(dlc));
    }
}
