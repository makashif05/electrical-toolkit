import { router, Stack } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Line, Rect, Text as SvgText } from "react-native-svg";
import { colors } from "../theme";
import { power } from "../tools/power";

// The worked example from the web version
const example = { V: "600", I: "100", pf: "0.8" };
const expected = { S: 103.92, P: 83.14, Q: 62.35 };

export default function PowerScreen() {
  // "state" = values the screen remembers. When one changes, the screen redraws.
  const [phases, setPhases] = useState<1 | 3>(3);
  const [V, setV] = useState(example.V);
  const [I, setI] = useState(example.I);
  const [pf, setPf] = useState(example.pf);
  const [checked, setChecked] = useState(false);

  const result = power(phases, parseFloat(V), parseFloat(I), parseFloat(pf));
  const test = power(3, 600, 100, 0.8)!;

  function reset() {
    setPhases(3);
    setV(example.V);
    setI(example.I);
    setPf(example.pf);
  }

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
          <Text style={[styles.link, { color: "#ffffff" }]}>‹ Back</Text>
        </Pressable>
        <Text style={styles.title}>Power (kVA, kW, kVAR)</Text>

        <View style={styles.card}>
          <Text style={styles.heading}>INPUTS</Text>
          <View style={styles.row}>
            {([3, 1] as const).map((n) => (
              <Pressable
                key={n}
                onPress={() => setPhases(n)}
                style={[styles.choice, phases === n && styles.chosen]}
              >
                <Text style={styles.text}>{n === 3 ? "Three-phase" : "Single-phase"}</Text>
              </Pressable>
            ))}
          </View>
          <Field label="Voltage, V (line-to-line if three-phase)" value={V} onChange={setV} />
          <Field label="Line current, A" value={I} onChange={setI} />
          <Field label="Power factor (lagging), 0 to 1" value={pf} onChange={setPf} />
          <Pressable onPress={reset}>
            <Text style={styles.link}>Reset to worked-example values</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>CIRCUIT</Text>
          <Diagram phases={phases} V={V} I={I} />
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>RESULTS</Text>
          {result ? (
            <>
              <Result name="Apparent power S" where="At the load (all phases combined)" value={result.S} unit="kVA" />
              <Result name="Real power P" where="Consumed by the load (all phases)" value={result.P} unit="kW" />
              <Result name="Reactive power Q" where="Drawn by the load (all phases)" value={result.Q} unit="kVAR" />
            </>
          ) : (
            <Text style={styles.warning}>
              Unavailable: enter V above 0, I of 0 or more, and a power factor above 0 and up to 1.
            </Text>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>FORMULA</Text>
          <Text style={styles.text}>S = k · V · I   (k = √3 three-phase, 1 single-phase)</Text>
          <Text style={styles.text}>P = S · pf</Text>
          <Text style={styles.text}>Q = S · sin(φ),  φ = arccos(pf)</Text>
          <Text style={styles.note}>Assumptions: balanced load, sinusoidal waveforms.</Text>
          <Text style={styles.note}>Does not cover: unbalanced loads, harmonics, leading power factor.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>WORKED EXAMPLE CHECK</Text>
          <Text style={styles.note}>Three-phase, 600 V, 100 A, pf 0.8</Text>
          <Pressable onPress={() => setChecked(true)}>
            <Text style={styles.link}>Run check</Text>
          </Pressable>
          {checked &&
            (["S", "P", "Q"] as const).map((key) => {
              const pass = Math.abs(test[key] - expected[key]) <= 0.005;
              return (
                <Text key={key} style={{ color: pass ? colors.good : colors.bad }}>
                  {key}: expected {expected[key].toFixed(2)}, got {test[key].toFixed(2)} {pass ? "PASS" : "FAIL"}
                </Text>
              );
            })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// One labelled number box
function Field({ label, value, onChange }: { label: string; value: string; onChange: (t: string) => void }) {
  return (
    <View>
      <Text style={styles.note}>{label}</Text>
      <TextInput style={styles.input} value={value} onChangeText={onChange} keyboardType="decimal-pad" />
    </View>
  );
}

// One result line
function Result({ name, where, value, unit }: { name: string; where: string; value: number; unit: string }) {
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

// Source on the left, load on the right, one wire per conductor
function Diagram({ phases, V, I }: { phases: 1 | 3; V: string; I: string }) {
  const wires = phases === 3 ? [46, 62, 78] : [53, 71];
  const names = phases === 3 ? ["L1", "L2", "L3"] : ["L", "N"];
  return (
    <Svg viewBox="0 0 360 135" style={{ width: "100%", aspectRatio: 360 / 135 }}>
      <Rect x="8" y="26" width="56" height="72" rx="5" stroke={colors.muted} strokeWidth="2" fill="none" />
      <SvgText x="36" y="66" fill={colors.text} fontSize="11" textAnchor="middle">{V} V</SvgText>
      <Rect x="290" y="26" width="62" height="72" rx="5" stroke={colors.accent} strokeWidth="2" fill="none" />
      <SvgText x="321" y="59" fill={colors.text} fontSize="11" textAnchor="middle">Load</SvgText>
      <SvgText x="321" y="75" fill={colors.muted} fontSize="11" textAnchor="middle">S, P, Q</SvgText>
      {wires.map((y) => (
        <Line key={y} x1="64" y1={y} x2="290" y2={y} stroke={colors.muted} strokeWidth="2" />
      ))}
      {wires.map((y, i) => (
        <SvgText key={names[i]} x="72" y={y - 3} fill={colors.muted} fontSize="11">{names[i]}</SvgText>
      ))}
      <SvgText x="177" y="18" fill={colors.accent} fontSize="11" textAnchor="middle">I = {I} A</SvgText>
      <SvgText x="177" y="116" fill={colors.text} fontSize="11" textAnchor="middle">
        {phases === 3 ? "Three-phase, balanced" : "Single-phase, out and back"}
      </SvgText>
      <SvgText x="177" y="130" fill={colors.muted} fontSize="11" textAnchor="middle">
        S, P, Q = power taken by the load
      </SvgText>
    </Svg>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 12 },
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