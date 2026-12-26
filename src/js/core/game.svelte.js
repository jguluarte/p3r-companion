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

    hasBond = (a) => this.bond(a) || this.settings.spoilers.shouldShowAllSocial;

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

    isCompleted = (activity) => {
        const isLogged = this.activities.isCompleted(activity);

        return isLogged || this.#hasRegisteredAll(activity);
    };

    #hasPersonaPrerequisites = (persona) => {
        const { shouldShowAllPersonas } = this.settings.spoilers;

        if (shouldShowAllPersonas) return this.#hasRequiredDLC(persona);

        return this.hasMetPrerequisites(persona);
    };

    #hasRequiredDLC = (persona) => {
        return !persona.isDLC || this.hasDLC(persona.prerequisites.dlc);
    };

    #isUncompleted = (activity) => !this.isCompleted(activity);

    #hasRegisteredAll = ({ personas }) => {
        if (!personas) return false;

        const { registered } = this.compendium;

        return personas.every((p) => registered.includes(p));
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
}
