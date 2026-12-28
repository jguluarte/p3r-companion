import jsyaml from "js-yaml";
import scheduleYaml from "@data/schedule.yaml?raw";

import { TIME_OF_DAY } from "@constants";
import { Day, Timeline } from "@js/schedule/timeline.js";

import * as raw from "./fixtures/raw_data.js";

export { raw };

const scheduleDays = jsyaml.load(scheduleYaml);

export const timeline = Timeline.fromYAML(scheduleDays);

const { activities: schedule } = timeline;

const listEntries = (day) =>
    Object.keys(TIME_OF_DAY).flatMap((time) =>
        (day[time] ?? []).map((rawActivity) => ({
            date: day.date,
            time,
            rawActivity,
        })),
    );

export const scheduleEntries = scheduleDays.flatMap(listEntries);

export const findScheduleEntry = (isWanted) =>
    scheduleEntries.find(({ rawActivity }) => isWanted(rawActivity));

export const createScheduleDay = (...entries) => {
    const [{ date }] = entries;
    const byTime = Map.groupBy(entries, ({ time }) => time);
    const rawActivitiesByTime = [...byTime].map(([time, group]) => [
        time,
        group.map(({ rawActivity }) => rawActivity),
    ]);

    return Day.fromYAML({ date, ...Object.fromEntries(rawActivitiesByTime) });
};

export const findScheduleDay = (isWanted) =>
    createScheduleDay(findScheduleEntry(isWanted));

const hasSeveralAnswers = ({ answers }) => answers?.length > 1;

export const firstWithSeveralAnswers = schedule.find(hasSeveralAnswers);

const date = new Date("2009-04-21");

const createActivity = (rawActivity) => createDay(rawActivity).activities[0];

export const createTimeline = (...rawActivities) => {
    return Timeline.fromYAML([{ date, evening: rawActivities }]);
};

export const createDay = (...rawActivities) =>
    createTimeline(...rawActivities).days[0];

export const storyBattle = createActivity(raw.storyBattle);
export const stayAwake = createActivity(raw.stayAwake);
export const buyTakoyaki = createActivity(raw.buyTakoyaki);
export const reachLevel = createActivity(raw.reachLevel);
export const sellMaterials = createActivity(raw.sellMaterials);
export const wildDuckBurger = createActivity(raw.wildDuckBurger);
export const studyTogether = createActivity(raw.studyTogether);
export const watchMovie = createActivity(raw.watchMovie);
export const clearMenu = createActivity(raw.clearMenu);
export const washDishes = createActivity(raw.washDishes);
export const findKey = createActivity(raw.findKey);
export const returnNotebook = createActivity(raw.returnNotebook);
export const readRequests = createActivity(raw.readRequests);
export const junpei = createActivity(raw.junpei);
export const junpeiEnding = createActivity(raw.junpeiEnding);
export const kazushi = createActivity(raw.kazushi);
export const practiceWithTeammate = createActivity(raw.practiceWithTeammate);
export const streetMusician = createActivity(raw.streetMusician);
export const foolStory = createActivity(raw.foolStory);
export const foolRank1 = createActivity(raw.foolRank1);
export const foolRank2 = createActivity(raw.foolRank2);
export const goIntoBookworms = createActivity(raw.goIntoBookworms);
export const havePixie = createActivity(raw.havePixie);
export const havePixieAndNekomata = createActivity(raw.havePixieAndNekomata);
export const fuseOmoikane = createActivity(raw.fuseOmoikane);

export const april21 = Day.fromYAML(raw.april21);
export const april21WithPersonas = Day.fromYAML(raw.april21WithPersonas);
export const april21WithFusions = Day.fromYAML(raw.april21WithFusions);
export const april22 = Day.fromYAML(raw.april22);
export const april28 = Day.fromYAML(raw.april28);
