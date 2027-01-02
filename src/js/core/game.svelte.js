import { Party } from "./party.js";
import { SaveFile } from "./storage.svelte.js";
import { everyDLC, dlcWithId } from "@js/dlc/dlc.js";
import { NormalFusion } from "@js/fusion/fusion.js";

const byArcana = ({ arcana }) => arcana;

export class Game {
    #currentActivity;

    #saveFile;
    #rankUpsByArcana;
    #unlocked;
    #ownedDLCPersonas;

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
        this.player = saveFile.player;
        this.settings = saveFile.settings;
        this.#saveFile = saveFile;
        this.party = new Party(this.compendium);

        this.personas = $derived(
            personas.filter(this.#hasPersonaPrerequisites),
        );
        this.#unlocked = $derived(personas.filter(this.#isUnlocked));
        this.#ownedDLCPersonas = $derived(personas.filter(this.#isOwnedDLC));

        this.skills = $derived(skills.filter(this.#hasSkillPrerequisites));

        this.socialBonds = $derived(arcana.filter((a) => this.hasBond(a.name)));

        this.compendium.setUpFusion(
            new NormalFusion(arcanaChart),
            () => this.#unlocked,
        );
        this.compendium.setUpDLC(() => this.#ownedDLCPersonas);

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

    hasReachedLevel = (level) => level <= this.player.level;

    canRegister = (persona) => this.hasReachedLevel(persona.level);

    canUnregister = (persona) =>
        this.compendium.canUnregister(persona) && !this.party.has(persona);

    isLevelAppropriate = ({ level }) =>
        this.settings.spoilers.shouldShowAllPersonas ||
        this.hasReachedLevel(level);

    canUse = (persona) =>
        this.isLevelAppropriate(persona) || this.compendium.has(persona);

    formulaFor = (persona) =>
        this.compendium
            .formulaFor(persona)
            .filter((ingredients) => ingredients.every(this.canUse));

    recipesUsing = (persona) => {
        if (!this.canUse(persona)) return [];

        return this.compendium
            .recipesUsing(persona)
            .filter(({ partner }) => this.canUse(partner))
            .filter(({ result }) => this.isLevelAppropriate(result))
            .map(({ partner, result }) => [partner, result]);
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

    #hasPersonaPrerequisites = (persona) => {
        const { shouldShowAllPersonas } = this.settings.spoilers;

        if (shouldShowAllPersonas) return this.#hasRequiredDLC(persona);
        if (persona.isDLC) return this.#hasRequiredDLC(persona);

        return this.hasMetPrerequisites(persona);
    };

    #isUnlocked = (persona) => {
        if (this.#hasPersonaPrerequisites(persona)) return true;

        const unmet = Object.keys(this.unmetPrerequisites(persona));

        return unmet.every((type) => type === "level");
    };

    #isOwnedDLC = ({ isDLC, prerequisites }) =>
        isDLC && this.hasDLC(prerequisites.dlc);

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
