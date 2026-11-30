import React from "react";
import Renderer, { act } from "react-test-renderer";
import { Alert, TextInput } from "react-native";
import storage from "@react-native-async-storage/async-storage";
import { Button } from "../packages/react-native/ui";
import { contract } from "../src/contract";
import { ordered } from "../packages/core/engine";
import { readFileSync } from "node:fs";
process.env.EXPO_PUBLIC_REFLOW = "1";
const App = require("../App").default;
let tree;
async function mount() {
  await act(async () => {
    tree = Renderer.create(<App />);
  });
}
function button(title) {
  const found = tree.root
    .findAllByType(Button)
    .find((b) => b.props.title === title);
  if (!found) throw Error("找不到按钮 " + title);
  return found;
}
const press = async (title) => act(async () => button(title).props.onPress());
afterEach(async () => {
  await act(async () => tree?.unmount());
  jest.restoreAllMocks();
});
test("已回写的默认布局渲染在快捷区，移动后新建、发送、收藏，重启恢复", async () => {
  await storage.clear();
  await mount();
  const buttons = tree.root.findAllByType(Button).map((b) => b.props.title);
  expect(buttons.indexOf("＋ 新建会话")).toBeLessThan(
    buttons.indexOf("模型 · 速记"),
  );
  const fixture = JSON.parse(
    readFileSync("artifacts/reflow-layout-home-v1.json", "utf8"),
  );
  expect(ordered(contract.baseline, "quick-actions")).toEqual(
    ordered(fixture.finalLayout, "quick-actions"),
  );
  await press("＋ 新建会话");
  await press("设置");
  const alert = jest.spyOn(Alert, "alert");
  await press("整理布局");
  await act(async () => alert.mock.calls.at(-1)[2][1].onPress());
  await press("新建会话 · compact");
  await press("移至会话工具 · compact");
  await press("完成");
  await press("＋ 新建会话");
  await act(async () =>
    tree.root.findByType(TextInput).props.onChangeText("合成测试问题"),
  );
  await press("发送");
  await press("收藏回应");
  await act(async () => tree.unmount());
  await mount();
  const data = JSON.parse(await storage.getItem("notebook:v1"));
  expect(data.sessions.length).toBe(3);
  expect(data.sessions[0].messages[0].saved).toBe(true);
  const key = await storage.getItem("reflow:reflow-research-demo:home:1");
  expect(
    JSON.parse(await storage.getItem(key)).finalLayout.find(
      (p) => p.id === "home.new-chat",
    ).region,
  ).toBe("bottom-tools");
  expect(tree.root.findAllByType(Button).map((b) => b.props.title)).toContain(
    "取消收藏",
  );
});
