import * as schema from "@js/schedule/schema.js";
import { activityFactory } from "@js/schedule/activity.js";
import { Day } from "@js/schedule/timeline.js";

import * as raw from "./fixtures/raw_data.js";

export { raw };

const activityOf = (yaml) => activityFactory(schema.ActivityTypes.parse(yaml));

export const storyBattle = activityOf(raw.storyBattle);
export const stayAwake = activityOf(raw.stayAwake);
export const buyWeapons = activityOf(raw.buyWeapons);
export const buyTakoyaki = activityOf(raw.buyTakoyaki);
export const sellMaterials = activityOf(raw.sellMaterials);
export const wildDuckBurger = activityOf(raw.wildDuckBurger);
export const kazushi = activityOf(raw.kazushi);
export const goIntoBookworms = activityOf(raw.goIntoBookworms);
export const velvetRoomPrep = activityOf(raw.velvetRoomPrep);
export const omoikaneEarlier = activityOf(raw.omoikaneEarlier);
export const omoikaneLater = activityOf(raw.omoikaneLater);

export const april21 = Day.fromYAML(raw.april21);
export const april22 = Day.fromYAML(raw.april22);
export const april28 = Day.fromYAML(raw.april28);
