import test from "node:test";
import assert from "node:assert/strict";
import {
  mkdtempSync,
  mkdirSync,
  copyFileSync,
  writeFileSync,
  readFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readContract, apply, root } from "../scripts/apply.mjs";
import {
  validate,
  change,
  start,
  edit,
  pack,
  unpack,
  diff,
  ordered,
} from "../packages/core/engine.ts";
import {
  initialBook,
  send,
  createSession,
  validBook,
} from "../src/notebook-state.ts";
const c = readContract(),
  base = c.baseline,
  h = start(base),
  quota = "home.quota";
test("跨区重排和尺寸适配为一步；撤销、重做和重置", () => {
  const a = edit(c, base, quota, {
    region: "quick-actions",
    size: "compact",
    order: 0,
  });
  assert.equal(ordered(a, "quick-actions")[0].id, quota);
  validate(c, a);
  const one = change(h, a),
    two = change(one, edit(c, a, quota, { order: 1 }));
  assert.deepEqual(change(two, "undo").present, one.present);
  assert.deepEqual(change(change(two, "undo"), "redo").present, two.present);
  assert.deepEqual(change(two, base).present, base);
  assert.equal(change(change(two, "undo"), base).future.length, 0);
  assert.deepEqual(h.present, base);
});
test("隐藏恢复、合法尺寸与净差异", () => {
  const v = edit(c, base, quota, { visible: false });
  assert.equal(diff(base, v).length, 1);
  assert.deepEqual(diff(base, edit(c, v, quota, { visible: true })), []);
  assert.throws(() => edit(c, base, "home.settings", { visible: false }));
  assert.throws(() =>
    edit(
      {
        ...c,
        specs: {
          ...c.specs,
          [quota]: { ...c.specs[quota], fallback: "missing" },
        },
      },
      base,
      quota,
      { visible: false },
    ),
  );
});
for (const [name, patch] of Object.entries({
  非法区域: { region: "header" },
  非法组合: { region: "quick-actions", size: "card" },
  非法尺寸: { size: "giant" },
  越界: { order: 200 },
  负位置: { order: -1 },
})) {
  test(name, () => assert.throws(() => edit(c, base, quota, patch)));
}
test("拒绝缺失、重复、损坏、过大及锁定布局", () => {
  for (const v of [
    null,
    [],
    [...base.slice(1), base[1]],
    base.map((p) => (p.id === "home.settings" ? { ...p, visible: false } : p)),
  ])
    assert.throws(() => validate(c, v));
  for (const raw of ["{", "x".repeat(262145)])
    assert.throws(() => unpack(c, raw));
});
test("导出往返，拒绝伪造协议、过期基准、映射路径和操作", () => {
  const p = pack(c, change(h, edit(c, base, quota, { visible: false })));
  assert.deepEqual(unpack(c, JSON.stringify(p)).present, p.finalLayout);
  for (const patch of [
    { schemaVersion: 2 },
    { baselineRevision: "old" },
    { projectId: "other" },
    { sourceMap: [{ componentFile: "../outside" }] },
    { operations: [] },
    { finalLayout: [...base.slice(1), { ...base[0], id: "unknown" }] },
  ])
    assert.throws(() => unpack(c, JSON.stringify({ ...p, ...patch })));
});
test("真实文件回写只触及默认布局，重复回写被拒绝", () => {
  const dir = mkdtempSync(join(tmpdir(), "reflow-test-"));
  mkdirSync(join(dir, "src"));
  for (const name of ["default-layout", "registry", "source-map"])
    copyFileSync(
      join(root, "src", name + ".json"),
      join(dir, "src", name + ".json"),
    );
  const file = join(dir, "draft.json"),
    p = pack(c, change(h, edit(c, base, quota, { visible: false })));
  writeFileSync(file, JSON.stringify(p));
  assert.equal(apply(file, false, dir).length, 1);
  apply(file, true, dir);
  assert.deepEqual(readContract(dir).baseline, p.finalLayout);
  assert.throws(() => apply(file, true, dir));
  assert.equal(readFileSync(file, "utf8"), JSON.stringify(p));
});
test("会话和模拟回应按选中会话保存", () => {
  const b = createSession(initialBook(), "second"),
    sent = send(b, "测试问题", "m1");
  assert.ok(validBook(JSON.parse(JSON.stringify(sent))));
  assert.equal(sent.sent, 1);
  assert.equal(sent.sessions[0].messages[0].question, "测试问题");
  assert.equal(sent.sessions[1].messages.length, 0);
  assert.equal(send(sent, " ", "m2"), sent);
});
