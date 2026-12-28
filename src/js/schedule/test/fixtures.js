import jsyaml from "js-yaml";
import scheduleYaml from "@data/schedule.yaml?raw";

import { TIME_OF_DAY } from "@constants";
import { Day, Timeline } from "@js/schedule/timeline.js";

import * as raw from "./fixtures/raw_data.js";

export { raw };

const scheduleDays = jsyaml.load(scheduleYaml);

export const timeline = Timeline.fromYAML(scheduleDays);

const { activities: schedule } = timeline;

const linesOn = (day) =>
    Object.keys(TIME_OF_DAY).flatMap((time) =>
        (day[time] ?? []).map((line) => ({ date: day.date, time, line })),
    );

export const scheduleLines = scheduleDays.flatMap(linesOn);

export const firstLine = (isWanted) =>
    scheduleLines.find(({ line }) => isWanted(line));

export const dayOf = (...entries) => {
    const [{ date }] = entries;
    const byTime = Map.groupBy(entries, ({ time }) => time);
    const lines = [...byTime].map(([time, group]) => [
        time,
        group.map(({ line }) => line),
    ]);

    return Day.fromYAML({ date, ...Object.fromEntries(lines) });
};

export const dayOfFirst = (isWanted) => dayOf(firstLine(isWanted));

const hasSeveralAnswers = ({ answers }) => answers?.length > 1;

export const firstWithSeveralAnswers = schedule.find(hasSeveralAnswers);

const date = new Date("2009-04-21");

const activityOf = (yaml) => {
    const day = Day.fromYAML({ date, evening: [yaml] });

    return day.activities[0];
};

export const timelineOf = (...yamls) => {
    return Timeline.fromYAML([{ date, evening: yamls }]);
};

export const dayWith = (...yamls) => timelineOf(...yamls).days[0];

export const storyBattle = activityOf(raw.storyBattle);
export const stayAwake = activityOf(raw.stayAwake);
export const buyWeapons = activityOf(raw.buyWeapons);
export const buyTakoyaki = activityOf(raw.buyTakoyaki);
export const reachLevel = activityOf(raw.reachLevel);
export const sellMaterials = activityOf(raw.sellMaterials);
export const wildDuckBurger = activityOf(raw.wildDuckBurger);
export const studyTogether = activityOf(raw.studyTogether);
export const watchMovie = activityOf(raw.watchMovie);
export const clearMenu = activityOf(raw.clearMenu);
export const washDishes = activityOf(raw.washDishes);
export const findKey = activityOf(raw.findKey);
export const returnNotebook = activityOf(raw.returnNotebook);
export const readRequests = activityOf(raw.readRequests);
export const junpei = activityOf(raw.junpei);
export const junpeiEnding = activityOf(raw.junpeiEnding);
export const kazushi = activityOf(raw.kazushi);
export const practiceWithTeammate = activityOf(raw.practiceWithTeammate);
export const streetMusician = activityOf(raw.streetMusician);
export const foolStory = activityOf(raw.foolStory);
export const foolRank1 = activityOf(raw.foolRank1);
export const foolRank2 = activityOf(raw.foolRank2);
export const goIntoBookworms = activityOf(raw.goIntoBookworms);
export const havePixie = activityOf(raw.havePixie);
export const havePixieAndNekomata = activityOf(raw.havePixieAndNekomata);
export const fuseOmoikane = activityOf(raw.fuseOmoikane);

export const april21 = Day.fromYAML(raw.april21);
export const april21WithPersonas = Day.fromYAML(raw.april21WithPersonas);
export const april21WithFusions = Day.fromYAML(raw.april21WithFusions);
export const april22 = Day.fromYAML(raw.april22);
export const april28 = Day.fromYAML(raw.april28);
