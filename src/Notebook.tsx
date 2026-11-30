import React from "react";
import { Alert, Text, TextInput, View } from "react-native";
import type { Placement } from "../packages/core/engine";
import { type Book, createSession, send } from "./notebook-state";
import { Button, Card, color, styles as s } from "../packages/react-native/ui";
export type NotebookProps = {
  book: Book;
  update: React.Dispatch<React.SetStateAction<Book>>;
  input: string;
  setInput: (s: string) => void;
  settings: () => void;
  requestEdit?: () => void;
};
export const unique = () =>
  Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
export function NotebookWidget({
  p,
  book,
  update,
  input,
  setInput,
  settings,
  requestEdit,
}: NotebookProps & { p: Placement }) {
  const newChat = () => {
    update((b) => createSession(b, unique()));
    setInput("");
  };
  const setSaved = (id: string) =>
    update((b) => ({
      ...b,
      sessions: b.sessions.map((x) => ({
        ...x,
        messages: x.messages.map((m) =>
          m.id === id ? { ...m, saved: !m.saved } : m,
        ),
      })),
    }));
  switch (p.id) {
    case "home.settings":
      return (
        <View
          style={[
            s.row,
            { justifyContent: "space-between", paddingVertical: 6 },
          ]}
        >
          <Text
            style={{
              fontSize: 18,
              fontWeight: "800",
              color: color.ink,
              letterSpacing: 1,
            }}
          >
            ◒ Reflow
          </Text>
          <Button title="设置" onPress={settings} onLongPress={requestEdit} />
        </View>
      );
    case "home.model":
      return (
        <Button
          title={"模型 · " + book.model}
          onPress={() =>
            update((b) => ({
              ...b,
              model: b.model === "速记" ? "深读" : "速记",
            }))
          }
        />
      );
    case "home.new-chat":
      return <Button title="＋ 新建会话" primary onPress={newChat} />;
    case "home.quota":
      return p.size === "compact" ? (
        <Text style={s.body}>模拟额度 {100 - book.sent} / 100</Text>
      ) : (
        <View style={[s.card, { backgroundColor: color.ink }]}>
          <Text style={{ color: color.lime }}>本地模拟额度</Text>
          <Text style={{ color: color.white, fontSize: 32, fontWeight: "600" }}>
            {100 - book.sent}
            <Text style={{ fontSize: 16 }}> / 100</Text>
          </Text>
          <View style={{ height: 4, backgroundColor: "#486450" }}>
            <View
              style={{
                width: `${100 - book.sent}%`,
                height: 4,
                backgroundColor: color.lime,
              }}
            />
          </View>
        </View>
      );
    case "home.pinned":
    case "home.history": {
      const pinned = p.id === "home.pinned";
      const list = pinned
        ? book.sessions.filter((x) => x.pinned)
        : book.sessions;
      return (
        <Card title={pinned ? "置顶会话" : "会话历史"}>
          {!list.length && (
            <Text style={s.muted}>在历史中置顶想要回访的会话。</Text>
          )}
          {list.slice(0, p.size === "expanded" ? undefined : 2).map((x) => (
            <View key={x.id} style={s.row}>
              <Button
                title={(x.id === book.active ? "● " : "") + x.title}
                onPress={() => {
                  update((b) => ({ ...b, active: x.id }));
                  setInput("");
                }}
              />
              <Button
                title={x.pinned ? "取消置顶" : "置顶"}
                onPress={() =>
                  update((b) => ({
                    ...b,
                    sessions: b.sessions.map((t) =>
                      t.id === x.id ? { ...t, pinned: !t.pinned } : t,
                    ),
                  }))
                }
              />
            </View>
          ))}
        </Card>
      );
    }
    case "home.saved": {
      const saved = book.sessions
        .flatMap((t) => t.messages)
        .filter((m) => m.saved);
      return (
        <Card title={"研究收藏 · " + saved.length}>
          {saved.slice(0, p.size === "expanded" ? undefined : 1).map((m) => (
            <View key={m.id}>
              <Text style={s.body}>{m.question}</Text>
              {p.size === "expanded" && <Text style={s.muted}>{m.answer}</Text>}
              <Button title="移出收藏" onPress={() => setSaved(m.id)} />
            </View>
          ))}
          {!saved.length && (
            <Text style={s.muted}>会话中收藏的回应会出现在这里。</Text>
          )}
        </Card>
      );
    }
    case "home.attachment":
      return (
        <Button
          title={book.attachment ? "移除示例附件" : "＋ 示例附件"}
          onPress={() => update((b) => ({ ...b, attachment: !b.attachment }))}
        />
      );
    case "home.voice":
      return (
        <Button
          title="模拟语音"
          onPress={() =>
            Alert.alert("语音演示", "此入口仅演示交互，麦克风保持关闭。")
          }
        />
      );
    case "home.composer":
      return (
        <View style={s.row}>
          <TextInput
            accessibilityLabel="研究问题"
            placeholder="写下研究问题…"
            placeholderTextColor={color.muted}
            value={input}
            onChangeText={setInput}
            multiline
            maxLength={2000}
            style={[
              s.body,
              {
                flex: 1,
                minHeight: 46,
                maxHeight: 100,
                padding: 10,
                backgroundColor: color.white,
                borderRadius: 12,
              },
            ]}
          />
          <Button
            title="发送"
            disabled={!input.trim() || book.sent >= 100}
            primary
            onPress={() => {
              update((b) => send(b, input, unique()));
              setInput("");
            }}
          />
        </View>
      );
    default:
      return null;
  }
}
export function Conversation({
  book,
  update,
}: Pick<NotebookProps, "book" | "update">) {
  const session = book.sessions.find((x) => x.id === book.active)!;
  return (
    <Card title={session.title}>
      {!session.messages.length && (
        <Text style={s.muted}>写下第一个问题，开始这次研究。</Text>
      )}
      {session.messages.map((m) => (
        <View key={m.id} style={{ gap: 6 }}>
          <Text style={[s.body, { fontWeight: "700" }]}>{m.question}</Text>
          <Text style={s.body}>{m.answer}</Text>
          <Button
            title={m.saved ? "取消收藏" : "收藏回应"}
            onPress={() =>
              update((b) => ({
                ...b,
                sessions: b.sessions.map((x) =>
                  x.id === session.id
                    ? {
                        ...x,
                        messages: x.messages.map((t) =>
                          t.id === m.id ? { ...t, saved: !t.saved } : t,
                        ),
                      }
                    : x,
                ),
              }))
            }
          />
        </View>
      ))}
    </Card>
  );
}
