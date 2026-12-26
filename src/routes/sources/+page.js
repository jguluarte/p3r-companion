import jsyaml from "js-yaml";
import { z } from "zod";

import creditsYaml from "@data/credits.yaml?raw";

const Credit = z.strictObject({
    data: z.string(),
    sources: z.array(z.url()),
});

export function load() {
    const credits = z.array(Credit).parse(jsyaml.load(creditsYaml));

    return { credits };
}
