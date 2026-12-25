import { Persona } from "@js/persona/persona.js";

import * as raw from "./fixtures/raw_data.js";

export { raw };

export const pixie = Persona.fromYAML(raw.pixie);
export const nekomata = Persona.fromYAML(raw.nekomata);
export const jackFrost = Persona.fromYAML(raw.jackFrost);
export const omoikane = Persona.fromYAML(raw.omoikane);
export const forneus = Persona.fromYAML(raw.forneus);
export const silky = Persona.fromYAML(raw.silky);
export const tamLin = Persona.fromYAML(raw.tamLin);
export const blackFrost = Persona.fromYAML(raw.blackFrost);
export const blackFrostAtFool2 = Persona.fromYAML(raw.blackFrostAtFool2);
export const jackOLantern = Persona.fromYAML(raw.jackOLantern);
export const kingFrost = Persona.fromYAML(raw.kingFrost);
export const arsene = Persona.fromYAML(raw.arsene);

export const byName = (list) => new Map(list.map((p) => [p.name, p]));

const all = [
    pixie,
    nekomata,
    jackFrost,
    omoikane,
    forneus,
    silky,
    tamLin,
    blackFrost,
    jackOLantern,
    kingFrost,
    arsene,
];

export const personas = byName(all);
