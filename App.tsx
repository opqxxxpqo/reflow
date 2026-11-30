import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  BackHandler,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  Text,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  ordered,
  pack,
  start,
  type History,
  type Placement,
} from "./packages/core/engine";
import { LayoutEditor } from "./packages/react-native/LayoutEditor";
import {
  loadDraft,
  saveDraft,
  shareLayout,
} from "./packages/react-native/storage";
import { contract as c } from "./src/contract";
import { Conversation, NotebookWidget, unique } from "./src/Notebook";
import { initialBook, validBook, createSession } from "./src/notebook-state";
import { Button, color, styles as s } from "./packages/react-native/ui";
const enabled = process.env.EXPO_PUBLIC_REFLOW === "1";
const zones = {
  header: "页首",
  "quick-actions": "快捷入口",
  "main-widgets": "研究空间",
  "bottom-tools": "会话工具",
  "composer-tools": "输入工具",
  composer: "输入栏",
};
function Notebook() {
  const [book, update] = useState(initialBook),
    [input, setInput] = useState(""),
    [ready, setReady] = useState(false),
    [settings, setSettings] = useState(false);
  const [saved, setSaved] = useState(() => start(c.baseline)),
    [working, work] = useState<History | null>(null),
    [old, setOld] = useState<string | null>(null);
  const writing = useRef(Promise.resolve()),
    saving = useRef(false);
  useEffect(() => {
    let active = true;
    async function read() {
      try {
        const raw = await AsyncStorage.getItem("notebook:v1");
        if (raw) {
          const b = JSON.parse(raw);
          if (!validBook(b)) throw Error();
          if (active) update(b);
        }
      } catch {
        Alert.alert("无法读取会话", "已使用初始会话。");
      }
      if (enabled)
        try {
          const d = await loadDraft(c);
          if (active) {
            setSaved(d.history);
            setOld(d.old);
            if (d.old)
              Alert.alert(
                "基准已更新",
                "使用新默认布局。旧版本草稿可从设置导出。",
              );
          }
        } catch {
          Alert.alert("布局草稿不可用", "已恢复源码默认布局。");
        }
      if (active) setReady(true);
    }
    void read();
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (ready)
      writing.current = writing.current
        .then(() => AsyncStorage.setItem("notebook:v1", JSON.stringify(book)))
        .catch(() => Alert.alert("会话保存失败"));
  }, [book, ready]);
  useEffect(() => {
    if (!working) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (!saving.current) work(null);
      return true;
    });
    return () => sub.remove();
  }, [working]);
  function begin() {
    if (!enabled) return;
    Alert.alert("整理研究空间？", "拖动、隐藏或调整组件，点完成保存。", [
      { text: "取消" },
      {
        text: "开始整理",
        onPress: () => {
          Keyboard.dismiss();
          setSettings(false);
          work(saved);
        },
      },
    ]);
  }
  async function done() {
    if (!working || saving.current) return;
    saving.current = true;
    try {
      await saveDraft(c, working);
      setSaved(working);
      work(null);
    } catch {
      Alert.alert("草稿保存失败", "请重试。");
    } finally {
      saving.current = false;
    }
  }
  async function share(raw: string) {
    try {
      await shareLayout(raw);
      Alert.alert("分享窗口已关闭", "草稿仍可再次导出。");
    } catch (e) {
      Alert.alert("导出失败", String(e));
    }
  }
  const render = (p: Placement) => (
    <NotebookWidget
      key={p.id}
      p={p}
      book={book}
      update={update}
      input={input}
      setInput={setInput}
      settings={() => setSettings(true)}
      requestEdit={enabled ? begin : undefined}
    />
  );
  const region = (id: string) =>
    ordered(saved.present, id)
      .filter((p) => p.visible)
      .map(render);
  if (!ready)
    return (
      <View style={s.page}>
        <Text style={s.body}>正在打开手记…</Text>
      </View>
    );
  if (enabled && working)
    return (
      <LayoutEditor
        contract={c}
        history={working}
        setHistory={(h) => {
          if (!saving.current) work(h);
        }}
        render={render}
        zones={zones}
        done={done}
        cancel={() => {
          if (!saving.current) work(null);
        }}
        share={() => void share(JSON.stringify(pack(c, working), null, 2))}
      />
    );
  return (
    <KeyboardAvoidingView
      style={s.page}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={{ paddingHorizontal: 18 }}>{region("header")}</View>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: 18,
          paddingVertical: 10,
          gap: book.compact ? 8 : 16,
        }}
      >
        <Text
          accessibilityRole="header"
          style={{
            fontSize: 38,
            fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
            fontWeight: "600",
            color: color.ink,
          }}
        >
          研究手记
        </Text>
        <View style={s.row}>{region("quick-actions")}</View>
        {region("main-widgets")}
        <Conversation book={book} update={update} />
        <View style={s.row}>{region("bottom-tools")}</View>
      </ScrollView>
      <View
        style={{
          padding: 10,
          gap: 6,
          borderTopWidth: 1,
          borderColor: color.line,
        }}
      >
        <View style={s.row}>{region("composer-tools")}</View>
        {region("composer")}
      </View>
      <Modal
        visible={settings}
        transparent
        animationType="fade"
        onRequestClose={() => setSettings(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "#172b2080",
            justifyContent: "center",
            padding: 24,
          }}
        >
          <View style={s.card}>
            <Text style={s.heading}>手记设置</Text>
            <Button
              title={"紧凑间距 · " + (book.compact ? "开" : "关")}
              onPress={() => update((b) => ({ ...b, compact: !b.compact }))}
            />
            <Button
              title="新建研究会话"
              onPress={() => {
                update((b) => createSession(b, unique()));
                setInput("");
                setSettings(false);
              }}
            />
            {enabled && <Button title="整理布局" onPress={begin} />}
            {enabled && old && (
              <Button title="导出旧基准草稿" onPress={() => void share(old)} />
            )}
            <Button
              primary
              title="返回手记"
              onPress={() => setSettings(false)}
            />
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}
export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={s.page}>
        <StatusBar barStyle="dark-content" />
        <Notebook />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
