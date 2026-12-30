import { router, Stack } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const solvers = [
  "Loads and power factor",
  "Line and load: supply voltage",
  "Line and load: currents",
  "Two sources through a line",
  "Two generators, one load",
  "Ideal transformer",
  "Transformer equivalent circuit",
  "Three-phase transformer bank",
  "Synchronous generator",
];

const calculators = [
  "Power (kVA, kW, kVAR)",
  "Voltage drop",
  "Power factor correction",
  "Transformer current",
  "Motor current",
  "Per-unit conversion",
  "Energy cost",
  "Short-circuit estimate",
];

// One column: a heading followed by a card for each tool
function Column({ title, tools }: { title: string; tools: string[] }) {
  return (
    <View style={styles.column}>
      <Text style={styles.heading}>{title}</Text>
      {tools.map((name) => {
        const page = name === "Voltage drop" ? "/voltage-drop" : name.startsWith("Power (") ? "/power" : null;
        return (
          <Pressable key={name} style={styles.card} disabled={!page} onPress={() => page && router.push(page)}>
            <Text style={styles.name}>{name}</Text>
            <Text style={styles.status}>{page ? "Tap to open" : "Unavailable: not built yet"}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>⚡ Electrical Toolkit</Text>
        <View style={styles.row}>
          <Column title="PROBLEM SOLVERS (for word problems)" tools={solvers} />
          <Column title="CALCULATORS (for quick calculations)" tools={calculators} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#000000" },
  content: { padding: 12 },
  title: { color: "#ffffff", fontSize: 24, fontWeight: "bold" },
  row: { flexDirection: "row", gap: 10 },
  column: { flex: 1 },
  heading: { color: "#fefefe", fontSize: 13, fontWeight: "bold", marginTop: 16, marginBottom: 8 },
  card: {
    backgroundColor: "#ffffff",
    borderColor: "#000000",
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    marginBottom: 8,
  },
  name: { color: "#000000", fontSize: 14, fontWeight: "600" },
  status: { color: "#1100fd", fontSize: 11, marginTop: 4 },
});