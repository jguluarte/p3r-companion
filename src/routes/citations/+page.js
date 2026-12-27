import jsyaml from "js-yaml";
import { z } from "zod";

import citationsYaml from "@data/citations.yaml?raw";

const Citation = z.strictObject({
    data: z.string(),
    sources: z.array(z.url()),
});

export function load() {
    const citations = z.array(Citation).parse(jsyaml.load(citationsYaml));

    return { citations };
}
