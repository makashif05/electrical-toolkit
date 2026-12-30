// Parts shared by the tool screens
import { router, Stack } from "expo-router";
import { ReactNode, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "../theme";

// The whole page: black background, Back button and title
export function Screen({ title, children }: { title: string; children: ReactNode }) {
  return (
    <SafeAreaView style={styles.screen}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
      >
        <Pressable onPress={() => router.back()}>
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
        <Text style={styles.title}>{title}</Text>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

// A white box with a heading
export function Card({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <View style={styles.card}>
      <Text style={styles.heading}>{heading}</Text>
      {children}
    </View>
  );
}

export function PhaseChoice({ phases, onChange }: { phases: 1 | 3; onChange: (n: 1 | 3) => void }) {
  return (
    <View style={styles.row}>
      {([3, 1] as const).map((n) => (
        <Pressable key={n} onPress={() => onChange(n)} style={[styles.choice, phases === n && styles.chosen]}>
          <Text style={styles.text}>{n === 3 ? "Three-phase" : "Single-phase"}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function Field({ label, value, onChange }: { label: string; value: string; onChange: (t: string) => void }) {
  return (
    <View>
      <Text style={styles.note}>{label}</Text>
      <TextInput style={styles.input} value={value} onChangeText={onChange} keyboardType="decimal-pad" />
    </View>
  );
}

export function LinkButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress}>
      <Text style={styles.link}>{label}</Text>
    </Pressable>
  );
}

export function Result({ name, where, value, unit }: { name: string; where: string; value: number; unit: string }) {
  return (
    <View style={styles.result}>
      <View style={{ flex: 1 }}>
        <Text style={styles.text}>{name}</Text>
        <Text style={styles.note}>{where}</Text>
      </View>
      <Text style={styles.value}>
        {value.toFixed(2)} {unit}
      </Text>
    </View>
  );
}

export function Unavailable({ reason }: { reason: string }) {
  return <Text style={styles.warning}>Unavailable: {reason}</Text>;
}

export function Formula({ lines, assumes, notCovered }: { lines: string[]; assumes: string; notCovered: string }) {
  return (
    <Card heading="FORMULA">
      {lines.map((line) => (
        <Text key={line} style={styles.text}>{line}</Text>
      ))}
      <Text style={styles.note}>Assumptions: {assumes}</Text>
      <Text style={styles.note}>Does not cover: {notCovered}</Text>
    </Card>
  );
}

// Each row is [name, expected by hand, answer from the app]
export function ExampleCheck({ inputs, rows }: { inputs: string; rows: [string, number, number][] }) {
  const [checked, setChecked] = useState(false);
  return (
    <Card heading="WORKED EXAMPLE CHECK">
      <Text style={styles.note}>{inputs}</Text>
      <LinkButton label="Run check" onPress={() => setChecked(true)} />
      {checked &&
        rows.map(([name, expected, got]) => {
          const pass = Math.abs(got - expected) <= 0.005;
          return (
            <Text key={name} style={{ color: pass ? colors.good : colors.bad }}>
              {name}: expected {expected.toFixed(2)}, got {got.toFixed(2)} {pass ? "PASS" : "FAIL"}
            </Text>
          );
        })}
    </Card>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 12 },
  back: { color: "#ffffff", fontSize: 15, paddingVertical: 8 },
  title: { color: "#ffffff", fontSize: 22, fontWeight: "bold", marginVertical: 10 },
  card: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 10 },
  heading: { color: colors.muted, fontSize: 13, fontWeight: "bold", marginBottom: 8 },
  row: { flexDirection: "row", gap: 8, marginBottom: 10 },
  choice: { flex: 1, borderColor: colors.border, borderWidth: 1, borderRadius: 8, padding: 10, alignItems: "center" },
  chosen: { borderColor: colors.accent, borderWidth: 2 },
  input: { color: colors.text, borderColor: colors.border, borderWidth: 1, borderRadius: 8, padding: 10, fontSize: 16, marginTop: 4, marginBottom: 10 },
  result: { flexDirection: "row", alignItems: "center", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  value: { color: colors.text, fontSize: 18, fontWeight: "bold" },
  text: { color: colors.text, fontSize: 14 },
  note: { color: colors.muted, fontSize: 12, marginTop: 4 },
  link: { color: colors.accent, fontSize: 15, paddingVertical: 8 },
  warning: { color: colors.warning, fontSize: 14 },
});