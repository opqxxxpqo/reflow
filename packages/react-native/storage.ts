import AsyncStorage from "@react-native-async-storage/async-storage";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import {
  pack,
  start,
  unpack,
  type Contract,
  type History,
} from "../core/engine";
const prefix = (c: Contract) =>
  ["reflow", c.projectId, c.screenId, 1].join(":");
const key = (c: Contract) => prefix(c) + ":" + c.baselineRevision;
export async function loadDraft(c: Contract) {
  const [raw, last] = await Promise.all([
    AsyncStorage.getItem(key(c)),
    AsyncStorage.getItem(prefix(c)),
  ]);
  return {
    history: raw ? unpack(c, raw) : start(c.baseline),
    old: last && last !== key(c) ? await AsyncStorage.getItem(last) : null,
  };
}
export async function saveDraft(c: Contract, h: History) {
  await AsyncStorage.multiSet([
    [key(c), JSON.stringify(pack(c, h))],
    [prefix(c), key(c)],
  ]);
}
export async function shareLayout(raw: string) {
  if (!(await Sharing.isAvailableAsync()))
    throw new Error("此设备无法打开系统分享");
  const file = new File(
    Paths.cache,
    "reflow-layout-home-" + Date.now() + ".json",
  );
  file.create();
  file.write(raw);
  await Sharing.shareAsync(file.uri, {
    mimeType: "application/json",
    dialogTitle: "导出布局草稿",
  });
}
