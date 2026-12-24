import { Arcana } from "@js/arcana/arcana.js";

import * as raw from "./fixtures/raw_data.js";

export { raw };

export const fool = Arcana.fromYAML(raw.fool);
export const chariot = Arcana.fromYAML(raw.chariot);
