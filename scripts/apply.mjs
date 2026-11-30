import {
  readFileSync,
  statSync,
  openSync,
  closeSync,
  unlinkSync,
  writeFileSync,
  renameSync,
} from "node:fs";
import { createHash, randomUUID } from "node:crypto";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { unpack, diff } from "../packages/core/engine.ts";
export const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const parse = (path) => JSON.parse(readFileSync(path, "utf8"));
export function readContract(base = root) {
  const defaults = parse(resolve(base, "src/default-layout.json"));
  return {
    projectId: "reflow-research-demo",
    screenId: "home",
    baselineRevision: defaults.revision,
    baseline: defaults.placements,
    specs: parse(resolve(base, "src/registry.json")),
    sourceMap: parse(resolve(base, "src/source-map.json")),
  };
}
export function apply(file, write = false, base = root) {
  if (statSync(file).size > 262144) throw Error("文件过大");
  const raw = readFileSync(file, "utf8");
  const target = resolve(base, "src/default-layout.json"),
    lock = resolve(base, ".reflow-apply.lock");
  let fd, tmp;
  try {
    if (write) fd = openSync(lock, "wx");
    const original = readFileSync(target, "utf8"),
      c = readContract(base),
      h = unpack(c, raw);
    const changes = diff(c.baseline, h.present);
    if (write && changes.length) {
      const revision =
        "home-" +
        createHash("sha256")
          .update(c.baselineRevision + JSON.stringify(h.present))
          .digest("hex")
          .slice(0, 16);
      tmp = target + "." + randomUUID() + ".tmp";
      writeFileSync(
        tmp,
        JSON.stringify({ revision, placements: h.present }, null, 2) + "\n",
        { flag: "wx" },
      );
      if (readFileSync(target, "utf8") !== original)
        throw Error("源码在预览后已更新");
      renameSync(tmp, target);
      tmp = undefined;
    }
    return changes;
  } finally {
    if (tmp) unlinkSync(tmp);
    if (fd !== undefined) {
      closeSync(fd);
      unlinkSync(lock);
    }
  }
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    const args = process.argv.slice(2);
    if (
      args.length < 1 ||
      args.length > 2 ||
      (args[1] && args[1] !== "--write")
    )
      throw Error("使用 npm run apply -- <JSON> [--write]");
    console.log(JSON.stringify(apply(args[0], args[1] === "--write"), null, 2));
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
