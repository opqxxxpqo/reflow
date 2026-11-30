import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
export const color = {
  ink: "#1d382e",
  muted: "#51675d",
  paper: "#f7f5ed",
  line: "#cdd4c6",
  lime: "#d9ed9c",
  white: "#fffef9",
};
export const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: color.paper },
  row: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 8 },
  body: { fontSize: 15, color: color.ink, lineHeight: 22 },
  muted: { fontSize: 13, color: color.muted, lineHeight: 20 },
  heading: { fontSize: 22, fontWeight: "600", color: color.ink },
  card: {
    backgroundColor: color.white,
    borderColor: color.line,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  pill: {
    borderRadius: 12,
    backgroundColor: "#e7ebdf",
    minHeight: 42,
    paddingHorizontal: 13,
    paddingVertical: 10,
    justifyContent: "center",
  },
  buttonText: { fontSize: 14, color: color.ink, fontWeight: "600" },
});
export function Button({
  title,
  onPress,
  onLongPress,
  primary = false,
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  onLongPress?: () => void;
  primary?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => [
        styles.pill,
        primary && { backgroundColor: color.ink },
        { opacity: disabled ? 0.4 : pressed ? 0.65 : 1 },
      ]}
    >
      <Text style={[styles.buttonText, primary && { color: color.white }]}>
        {title}
      </Text>
    </Pressable>
  );
}
export function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.card}>
      <Text accessibilityRole="header" style={styles.heading}>
        {title}
      </Text>
      {children}
    </View>
  );
}
