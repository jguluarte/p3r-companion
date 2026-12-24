import { SocialBond } from "@js/social_bond/social_bond.js";
import {
    foolRank1,
    foolRank2,
    streetMusician,
} from "@js/schedule/test/fixtures.js";

import * as raw from "./fixtures/raw_data.js";

export { raw };

export const fool = SocialBond.fromYAML(raw.fool, [foolRank1, foolRank2]);
export const magician = SocialBond.fromYAML(raw.magician, [streetMusician]);
