import defaults from "./default-layout.json";
import registry from "./registry.json";
import sourceMap from "./source-map.json";
import type { Contract } from "../packages/core/engine";
export const contract: Contract = {
  projectId: "reflow-research-demo",
  screenId: "home",
  baselineRevision: defaults.revision,
  baseline: defaults.placements,
  specs: registry as Contract["specs"],
  sourceMap,
};
