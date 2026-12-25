import { SaveFile } from "./storage.svelte.js";
import { everyDLCPack, dlcPackWithId } from "@js/dlc/pack.js";

const byArcana = ({ arcana }) => arcana;

export class Game {
    #currentActivity;

    #saveFile;
    #rankUpsByArcana;

    constructor({
        personas = [],
        bondRankUps,
        schedule,
        saveFile = new SaveFile(),
    } = {}) {
        this.dlcPacks = everyDLCPack();
        this.#rankUpsByArcana = Map.groupBy(bondRankUps ?? [], byArcana);
        this.compendium = saveFile.compendium;
        this.activities = saveFile.activities;
        this.dlc = saveFile.dlc;
        this.settings = saveFile.settings;
        this.#saveFile = saveFile;

        this.personas = $derived(
            personas.filter(this.#hasPersonaPrerequisites),
        );

        this.#currentActivity = $derived(
            schedule.find(this.#isUncompleted) ?? schedule.at(-1),
        );
    }

    bond(arcana) {
        const rankUps = this.#rankUpsByArcana.get(arcana) ?? [];

        return this.activities.bondRank(rankUps);
    }

    isBondAvailable = (arcana) => {
        const isFormed = this.bond(arcana) >= 1;

        return isFormed || this.settings.shouldShowAllSocial;
    };

    hasDLC = (id) => this.dlc.has(dlcPackWithId(id));

    hasCompletedActivity = (ids) => {
        const log = this.activities.ids;

        return ids.every((id) => log.includes(id));
    };

    checkBonds = (ranks) => {
        const isReached = ([arcana, rank]) => this.bond(arcana) >= rank;

        return Object.entries(ranks).every(isReached);
    };

    #meets = {
        dlc: this.hasDLC,
        activity: this.hasCompletedActivity,
        bonds: this.checkBonds,
    };

    hasMetPrerequisites = (persona) => {
        const isMet = ([type, need]) => this.#meets[type](need);

        return Object.entries(persona.prerequisites).every(isMet);
    };

    unmetPrerequisites = (persona) => {
        const isUnmet = ([type, need]) => !this.#meets[type](need);
        const unmet = Object.entries(persona.prerequisites).filter(isUnmet);

        return Object.fromEntries(unmet);
    };

    #hasPersonaPrerequisites = (persona) => {
        if (this.settings.shouldShowAllPersonas) return this.#isOwned(persona);

        return this.hasMetPrerequisites(persona);
    };

    #isOwned = (persona) => {
        return !persona.isDLC || this.hasDLC(persona.prerequisites.dlc);
    };

    #isUncompleted = (activity) => !this.activities.isCompleted(activity);

    get date() {
        return this.#currentActivity.date;
    }

    get timeOfDay() {
        return this.#currentActivity.time;
    }

    get lastSaved() {
        return this.#saveFile.lastSaved;
    }
}
