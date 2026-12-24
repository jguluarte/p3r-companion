import { arcanaNamed } from "@js/arcana/arcana.js";
import { SocialBond } from "@js/social_bond/social_bond.js";
import { foolRank1, foolRank2 } from "@js/schedule/test/fixtures.js";

const foolArcana = arcanaNamed("fool");

export const fool = new SocialBond(foolArcana, [foolRank1, foolRank2]);
