import { z } from "zod";
import jsyaml from "js-yaml";

import arcanaChartYaml from "@data/arcana_chart.yaml?raw";

import { ALL_ARCANA, arcanaNamed } from "@js/arcana/arcana.js";

const ArcanaName = z.enum(ALL_ARCANA.map((arcana) => arcana.name));
const MixedArcana = z.string().transform(arcanaNamed).nullable();

const Schema = z.record(ArcanaName, z.record(ArcanaName, MixedArcana));

export const loadArcanaChart = (yaml) => Schema.parse(yaml);

const ARCANA_CHART = loadArcanaChart(jsyaml.load(arcanaChartYaml));

export const mixArcana = (first, second) =>
  ARCANA_CHART[first.name][second.name];
