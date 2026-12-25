import { loadArcanaFromYAML } from "@js/arcana/arcana.svelte.js";

import * as raw from "./fixtures/raw_data.js";

export { raw };

const fromYAML = await loadArcanaFromYAML();

export const fool = fromYAML.get("fool");
export const chariot = fromYAML.get("chariot");
