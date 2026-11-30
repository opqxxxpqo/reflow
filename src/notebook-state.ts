export type Message = {
  id: string;
  question: string;
  answer: string;
  saved: boolean;
};
export type Session = {
  id: string;
  title: string;
  pinned: boolean;
  messages: Message[];
};
export type Book = {
  sessions: Session[];
  active: string;
  model: "速记" | "深读";
  compact: boolean;
  attachment: boolean;
  sent: number;
};
export function initialBook(): Book {
  return {
    sessions: [
      {
        id: "welcome",
        title: "我的第一本研究手记",
        pinned: true,
        messages: [],
      },
    ],
    active: "welcome",
    model: "速记",
    compact: false,
    attachment: false,
    sent: 0,
  };
}
export function createSession(b: Book, id: string): Book {
  return {
    ...b,
    active: id,
    sessions: [
      { id, title: "未命名会话", pinned: false, messages: [] },
      ...b.sessions,
    ],
  };
}
export function send(b: Book, text: string, id: string): Book {
  const question = text.trim();
  if (!question || b.sent >= 100) return b;
  const answer =
    (b.model === "深读"
      ? "研究提纲：界定问题、记录证据，再比较不同解释。"
      : "速记提纲：记下一个观察和一个待核实的问题。") +
    (b.attachment ? "（已关联示例附件）" : "");
  return {
    ...b,
    sent: b.sent + 1,
    attachment: false,
    sessions: b.sessions.map((s) =>
      s.id === b.active
        ? {
            ...s,
            title: s.messages.length ? s.title : question.slice(0, 24),
            messages: [...s.messages, { id, question, answer, saved: false }],
          }
        : s,
    ),
  };
}
export function validBook(value: unknown): value is Book {
  const b = value as Book;
  return (
    !!b &&
    Array.isArray(b.sessions) &&
    b.sessions.some((s) => s.id === b.active) &&
    ["速记", "深读"].includes(b.model) &&
    typeof b.compact === "boolean" &&
    typeof b.attachment === "boolean" &&
    Number.isInteger(b.sent) &&
    b.sent >= 0 &&
    b.sent <= 100 &&
    b.sessions.every(
      (s) =>
        typeof s?.id === "string" &&
        typeof s.title === "string" &&
        typeof s.pinned === "boolean" &&
        Array.isArray(s.messages) &&
        s.messages.every(
          (m) =>
            typeof m?.id === "string" &&
            typeof m.question === "string" &&
            typeof m.answer === "string" &&
            typeof m.saved === "boolean",
        ),
    )
  );
}
