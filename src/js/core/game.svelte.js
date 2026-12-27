import { SaveFile } from "./storage.svelte.js";
import { everyDLCPack, dlcPackWithId } from "@js/dlc/pack.js";
import { NormalFusion } from "@js/fusion/fusion.js";

const byArcana = ({ arcana }) => arcana;

export class Game {
    #currentActivity;

    #saveFile;
    #rankUpsByArcana;

    constructor({
        personas = [],
        arcana = [],
        arcanaChart,
        bondRankUps,
        schedule,
        saveFile = new SaveFile(),
    } = {}) {
        this.dlcPacks = everyDLCPack();
        this.#rankUpsByArcana = Map.groupBy(bondRankUps ?? [], byArcana);
        this.compendium = saveFile.compendium;
        this.activities = saveFile.activities;
        this.answers = saveFile.answers;
        this.dlc = saveFile.dlc;
        this.settings = saveFile.settings;
        this.#saveFile = saveFile;

        this.personas = $derived(
            personas.filter(this.#hasPersonaPrerequisites),
        );

        this.socialBonds = $derived(arcana.filter((a) => this.hasBond(a.name)));

        this.compendium.fuseFrom(
            new NormalFusion(arcanaChart),
            () => this.personas,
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
        return this.dlcPacks.every((pack) => this.dlc.has(pack));
    }
}
