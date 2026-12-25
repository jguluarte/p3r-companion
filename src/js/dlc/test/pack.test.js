import jsyaml from "js-yaml";
import { describe, expect, test } from "vitest";

import dlcPacksYaml from "@data/dlc_packs.yaml?raw";

import { DLCPack } from "@js/dlc/pack.js";
import { loadDLCPacksFromYAML } from "@js/dlc/pack.svelte.js";

describe("the DLC packs loaded from dlc_packs.yaml", () => {
    test("are every pack in it, by id, in its order", async () => {
        const ids = jsyaml.load(dlcPacksYaml).map(({ id }) => id);

        const dlcPacks = await loadDLCPacksFromYAML();

        expect([...dlcPacks.keys()]).toEqual(ids);
    });

    test("hold each pack under its id", async () => {
        const name = "Persona 5 Royal Persona Set 1";
        const pack = new DLCPack({ id: "p5r-1", name });

        const dlcPacks = await loadDLCPacksFromYAML();

        expect(dlcPacks.get(pack.id)).toEqual(pack);
    });
});
