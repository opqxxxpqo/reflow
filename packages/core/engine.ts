export type Placement = {
  id: string;
  region: string;
  order: number;
  size: string;
  visible: boolean;
};
export type Layout = Placement[];
export type Spec = {
  label: string;
  zones: Record<string, string[]>;
  locked: boolean;
  fallback?: string;
};
export type Contract = {
  projectId: string;
  screenId: string;
  baselineRevision: string;
  baseline: Layout;
  specs: Record<string, Spec>;
  sourceMap: object[];
};
export function check(ok: unknown, message: string): asserts ok {
  if (!ok) throw new Error(message);
}
export function ordered(layout: Layout, region: string) {
  return layout
    .filter((p) => p.region === region)
    .sort((a, b) => a.order - b.order);
}
export function equal(a: Placement, b: Placement) {
  return (
    a.id === b.id &&
    a.order === b.order &&
    a.region === b.region &&
    a.size === b.size &&
    a.visible === b.visible
  );
}
export function validate(c: Contract, value: unknown): asserts value is Layout {
  check(
    Array.isArray(value) &&
      value.length === c.baseline.length &&
      value.length <= 100,
    "组件数量错误",
  );
  const ids = new Set(),
    slots = new Set();
  for (const p of value) {
    const b = c.baseline.find((x) => x.id === p?.id);
    check(b && !ids.has(p.id), "未知或重复组件");
    check(
      Object.keys(p).sort().join(",") === "id,order,region,size,visible",
      "组件字段错误",
    );
    const s = c.specs[p.id];
    check(
      Object.prototype.hasOwnProperty.call(s.zones, p.region) && s.zones[p.region].includes(p.size),
      "目标区域或尺寸不支持",
    );
    check(
      typeof p.visible === "boolean" &&
        Number.isSafeInteger(p.order) &&
        p.order >= 0 &&
        p.order < ordered(value, p.region).length,
      "布局位置或可见性错误",
    );
    const slot = JSON.stringify([p.region, p.order]);
    check(!slots.has(slot), "位置重复");
    check(!s.locked || equal(p, b), "组件已锁定");
    check(
      p.visible ||
        !s.fallback ||
        value.some((x) => x?.id === s.fallback && x.visible === true),
      "需要保留备用入口",
    );
    ids.add(p.id);
    slots.add(slot);
  }
}
export function edit(
  c: Contract,
  layout: Layout,
  id: string,
  patch: Partial<Omit<Placement, "id">>,
): Layout {
  const old = layout.find((p) => p.id === id);
  check(old && !c.specs[id].locked, "组件已锁定或不存在");
  const next = { ...old, ...patch };
  let rest = layout.filter((p) => p.id !== id);
  const target = ordered(rest, next.region);
  check(
    Number.isInteger(next.order) &&
      next.order >= 0 &&
      next.order <= target.length,
    "超出区域范围",
  );
  target.splice(next.order, 0, next);
  const groups = [target];
  if (old.region !== next.region) groups.push(ordered(rest, old.region));
  rest = rest.filter(
    (p) => p.region !== next.region && p.region !== old.region,
  );
  for (const group of groups)
    rest.push(...group.map((p, order) => ({ ...p, order })));
  validate(c, rest);
  return c.baseline.map((b) => rest.find((p) => p.id === b.id)!);
}
export function diff(before: Layout, after: Layout) {
  return before.flatMap((b) => {
    const a = after.find((p) => p.id === b.id)!;
    return equal(b, a) ? [] : [{ widgetId: b.id, before: b, after: a }];
  });
}
export type History = {
  past: Layout[];
  present: Layout;
  future: Layout[];
  revision: number;
};
export const start = (layout: Layout, revision = 0): History => ({
  past: [],
  present: layout,
  future: [],
  revision,
});
export function change(h: History, action: Layout | "undo" | "redo"): History {
  if (action === "undo")
    return h.past.length
      ? {
          past: h.past.slice(0, -1),
          present: h.past[h.past.length - 1],
          future: [h.present, ...h.future],
          revision: h.revision + 1,
        }
      : h;
  if (action === "redo")
    return h.future.length
      ? {
          past: [...h.past, h.present],
          present: h.future[0],
          future: h.future.slice(1),
          revision: h.revision + 1,
        }
      : h;
  if (!diff(h.present, action).length) return h;
  return {
    past: [...h.past.slice(-99), h.present],
    present: action,
    future: [],
    revision: h.revision + 1,
  };
}
export function pack(c: Contract, h: History, now = new Date().toISOString()) {
  validate(c, h.present);
  return {
    schemaVersion: 1,
    runtimeVersion: "0.1.0",
    projectId: c.projectId,
    screenId: c.screenId,
    baselineRevision: c.baselineRevision,
    draftRevision: h.revision,
    exportId: c.screenId + "-" + now,
    exportedAt: now,
    baseline: c.baseline,
    finalLayout: h.present,
    operations: diff(c.baseline, h.present),
    sourceMap: c.sourceMap,
  };
}
export function unpack(c: Contract, raw: string) {
  check(raw.length <= 262144, "文件过大");
  const v = JSON.parse(raw);
  check(
    v?.schemaVersion === 1 &&
      v.runtimeVersion === "0.1.0" &&
      v.projectId === c.projectId &&
      v.screenId === c.screenId,
    "项目或版本不匹配",
  );
  check(v.baselineRevision === c.baselineRevision, "基准已更新，请重新导出");
  validate(c, v.baseline);
  validate(c, v.finalLayout);
  check(!diff(c.baseline, v.baseline).length, "基准内容已变化");
  check(
    Number.isSafeInteger(v.draftRevision) &&
      v.draftRevision >= 0 &&
      typeof v.exportedAt === "string" &&
      Number.isFinite(Date.parse(v.exportedAt)) &&
      v.exportId === c.screenId + "-" + v.exportedAt,
    "导出信息错误",
  );
  check(
    JSON.stringify(c.sourceMap) === JSON.stringify(v.sourceMap),
    "源码映射不匹配",
  );
  check(
    JSON.stringify(diff(c.baseline, v.finalLayout)) ===
      JSON.stringify(v.operations),
    "净变更不匹配",
  );
  return start(v.finalLayout, v.draftRevision);
}

