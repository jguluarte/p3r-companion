import jsyaml from "js-yaml";
import arcanaYaml from "@data/arcana.yaml?raw";

const arcana = jsyaml.load(arcanaYaml);

const entryNamed = (name) => arcana.find((entry) => entry.name === name);

export const fool = entryNamed("fool");
export const chariot = entryNamed("chariot");

export const magician = {
    ...entryNamed("magician"),
    reward_item: "Made-up Item",
};
