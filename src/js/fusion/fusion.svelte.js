import jsyaml from "js-yaml";
import chartYaml from "@data/arcana_chart.yaml?raw";

import * as schema from "@js/fusion/schema.js";

export async function loadChartFromYAML() {
    return schema.Chart.parse(jsyaml.load(chartYaml));
}
