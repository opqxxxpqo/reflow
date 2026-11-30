import React from "react";
import Renderer, { act } from "react-test-renderer";
import storage from "@react-native-async-storage/async-storage";
import { Button } from "../packages/react-native/ui";
delete process.env.EXPO_PUBLIC_REFLOW;
const App = require("../App").default;
test("正式配置绕开测试草稿，设置保留业务入口", async () => {
  let tree;
  await act(async () => {
    tree = Renderer.create(<App />);
  });
  const buttons = () => tree.root.findAllByType(Button);
  await act(async () =>
    buttons()
      .find((b) => b.props.title === "设置")
      .props.onPress(),
  );
  expect(buttons().map((b) => b.props.title)).not.toContain("整理布局");
  expect(buttons().map((b) => b.props.title)).toContain("新建研究会话");
  expect(storage.getItem.mock.calls.map((args) => args[0])).toEqual([
    "notebook:v1",
  ]);
  await act(async () => tree.unmount());
});
