import React, { useRef, useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import {
  change,
  edit,
  ordered,
  type Contract,
  type History,
  type Placement,
} from "../core/engine";
import { Button, color, styles as s } from "./ui";
type Props = {
  contract: Contract;
  history: History;
  setHistory: (h: History) => void;
  zones: Record<string, string>;
  render: (p: Placement) => React.ReactNode;
  done: () => void;
  cancel: () => void;
  share: () => void;
};
type Target = { region: string; order: number; id?: string };
export function LayoutEditor({
  contract: c,
  history: h,
  setHistory,
  zones,
  render,
  done,
  cancel,
  share,
}: Props) {
  const [selected, select] = useState(""),
    [drag, setDrag] = useState(""),
    [hint, setHint] = useState("");
  const [target, setTarget] = useState<Target | null>(null);
  const nodes = useRef(new Map<string, { node: View; target: Target }>());
  const boxes = useRef<{ top: number; bottom: number; target: Target }[]>([]);
  const layout = h.present;
  const selectedP = layout.find((p) => p.id === selected);
  function register(key: string, t: Target, node: View | null) {
    if (node) nodes.current.set(key, { node, target: t });
    else nodes.current.delete(key);
  }
  function begin(id: string) {
    select(id);
    setDrag(id);
    setTarget(null);
    setHint("拖至组件或区域标题后松手");
    const measured: typeof boxes.current = [];
    boxes.current = measured;
    nodes.current.forEach(({ node, target: t }) =>
      node.measureInWindow((_x, y, _w, height) =>
        measured.push({ top: y, bottom: y + height, target: t }),
      ),
    );
  }
  function hit(y: number) {
    return (
      boxes.current.find((b) => y >= b.top && y < b.bottom)?.target ?? null
    );
  }
  function apply(id: string, patch: Partial<Omit<Placement, "id">>) {
    try {
      setHistory(change(h, edit(c, layout, id, patch)));
      setHint("已调整");
    } catch (e) {
      setHint((e as Error).message);
    }
  }
  function move(p: Placement, t: Target) {
    const sizes = c.specs[p.id].zones[t.region];
    if (!sizes) {
      setHint("此组件不能移至" + zones[t.region]);
      return;
    }
    const order = Math.min(
      t.order,
      ordered(layout, t.region).filter((x) => x.id !== p.id).length,
    );
    apply(p.id, {
      region: t.region,
      order,
      size: sizes.includes(p.size) ? p.size : sizes[0],
    });
  }
  function finish(p: Placement, y: number) {
    const t = hit(y);
    if (t) move(p, t);
    else setHint("未命中目标，保留原位");
    setDrag("");
    setTarget(null);
  }
  return (
    <View style={[s.page, { padding: 12, gap: 6 }]}>
      <View style={[s.row, { justifyContent: "space-between" }]}>
        <Text style={s.heading}>整理布局</Text>
        <View style={s.row}>
          <Button title="取消" onPress={cancel} />
          <Button primary title="完成" onPress={done} />
        </View>
      </View>
      <View style={s.row}>
        <Button
          title="撤销"
          disabled={!h.past.length}
          onPress={() => setHistory(change(h, "undo"))}
        />
        <Button
          title="重做"
          disabled={!h.future.length}
          onPress={() => setHistory(change(h, "redo"))}
        />
        <Button
          title="重置"
          onPress={() =>
            Alert.alert(
              "恢复源码默认布局？",
              "会话和收藏会保留，可用撤销恢复布局。",
              [
                { text: "取消" },
                {
                  text: "重置",
                  onPress: () => setHistory(change(h, c.baseline)),
                },
              ],
            )
          }
        />
        <Button title="导出" onPress={share} />
      </View>
      <ScrollView
        scrollEnabled={!drag}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ gap: 6, paddingVertical: 8 }}
      >
        {Object.entries(zones).map(([region, label]) => (
          <View key={region} style={{ gap: 4 }}>
            <View
              collapsable={false}
              ref={(n) => register(region, { region, order: 0 }, n)}
              style={{
                padding: 8,
                backgroundColor:
                  target?.region === region && !target.id
                    ? color.lime
                    : "#e7ebdf",
              }}
            >
              <Text style={s.muted}>{label}</Text>
            </View>
            {ordered(layout, region)
              .filter((p) => p.visible)
              .map((p) => {
                const spec = c.specs[p.id];
                return (
                  <View
                    key={p.id}
                    collapsable={false}
                    ref={(n) =>
                      register(p.id, { region, order: p.order, id: p.id }, n)
                    }
                    style={{
                      borderColor: target?.id === p.id ? color.ink : color.line,
                      borderTopWidth: target?.id === p.id ? 4 : 1,
                      padding: 6,
                      borderRadius: 10,
                      backgroundColor:
                        selected === p.id ? "#eaf1de" : color.white,
                    }}
                  >
                    <View style={s.row}>
                      {spec.locked ? (
                        <Text style={s.muted}>固定 · {spec.label}</Text>
                      ) : (
                        <>
                          <View
                            accessible={false}
                            onStartShouldSetResponder={() => true}
                            onResponderGrant={() => begin(p.id)}
                            onResponderMove={(e) =>
                              setTarget(hit(e.nativeEvent.pageY))
                            }
                            onResponderRelease={(e) =>
                              finish(p, e.nativeEvent.pageY)
                            }
                            onResponderTerminationRequest={() => false}
                            onResponderTerminate={() => {
                              setDrag("");
                              setTarget(null);
                            }}
                            style={[
                              s.pill,
                              {
                                backgroundColor:
                                  drag === p.id ? color.lime : "#e7ebdf",
                              },
                            ]}
                          >
                            <Text>⠿ 拖动</Text>
                          </View>
                          <Button
                            title={spec.label + " · " + p.size}
                            onPress={() => select(p.id)}
                          />
                        </>
                      )}
                    </View>
                    <View
                      pointerEvents="none"
                      importantForAccessibility="no-hide-descendants"
                    >
                      {render(p)}
                    </View>
                  </View>
                );
              })}
          </View>
        ))}
        <Text style={s.heading}>已隐藏</Text>
        {layout
          .filter((p) => !p.visible)
          .map((p) => (
            <Button
              key={p.id}
              title={"恢复 " + c.specs[p.id].label}
              onPress={() => apply(p.id, { visible: true })}
            />
          ))}
      </ScrollView>
      {!!selectedP && selectedP.visible && !c.specs[selected].locked && (
        <ScrollView style={{ maxHeight: 155 }}>
          <Text style={s.body}>{c.specs[selected].label}</Text>
          <View style={s.row}>
            <Button
              title="上移"
              disabled={!selectedP.order}
              onPress={() => apply(selected, { order: selectedP.order - 1 })}
            />
            <Button
              title="下移"
              disabled={
                selectedP.order >= ordered(layout, selectedP.region).length - 1
              }
              onPress={() => apply(selected, { order: selectedP.order + 1 })}
            />
            <Button
              title="隐藏"
              onPress={() => apply(selected, { visible: false })}
            />
            {c.specs[selected].zones[selectedP.region]
              .filter((size) => size !== selectedP.size)
              .map((size) => (
                <Button
                  title={"尺寸 " + size}
                  key={size}
                  onPress={() => apply(selected, { size })}
                />
              ))}
            {Object.keys(c.specs[selected].zones)
              .filter((r) => r !== selectedP.region)
              .map((region) => (
                <Button
                  key={region}
                  title={
                    "移至" +
                    zones[region] +
                    " · " +
                    c.specs[selected].zones[region][0]
                  }
                  onPress={() => move(selectedP, { region, order: 0 })}
                />
              ))}
          </View>
        </ScrollView>
      )}
      <Text style={s.muted} accessibilityLiveRegion="polite">
        {hint || "点选组件调整，或按住手柄拖动。"}
      </Text>
    </View>
  );
}
