import { useState } from "react";
import Svg, { Line, Path, Rect, Text as SvgText } from "react-native-svg";
import { Card, ExampleCheck, Field, Formula, LinkButton, PhaseChoice, Result, Screen, Unavailable } from "../components/ui";
import { colors } from "../theme";
import { voltageDrop } from "../tools/voltageDrop";

// The worked example from the web version
const example = { V: "600", I: "100", L: "150", R: "0.32", X: "0.08", pf: "0.9", n: "1" };

export default function VoltageDropScreen() {
  const [phases, setPhases] = useState<1 | 3>(3);
  const [v, setV] = useState(example);

  // Change one input and keep the others
  const set = (key: keyof typeof example) => (text: string) => setV({ ...v, [key]: text });

  const num = parseFloat;
  const result = voltageDrop(phases, num(v.V), num(v.I), num(v.L), num(v.R), num(v.X), num(v.pf), num(v.n));
  const test = voltageDrop(3, 600, 100, 150, 0.32, 0.08, 0.9, 1)!;

  return (
    <Screen title="Voltage drop">
      <Card heading="INPUTS">
        <PhaseChoice phases={phases} onChange={setPhases} />
        <Field label="Supply voltage, V (line-to-line if three-phase)" value={v.V} onChange={set("V")} />
        <Field label="Total load current, A" value={v.I} onChange={set("I")} />
        <Field label="Cable length, m (one way)" value={v.L} onChange={set("L")} />
        <Field label="Resistance per cable, Ω/km (from datasheet)" value={v.R} onChange={set("R")} />
        <Field label="Reactance per cable, Ω/km (from datasheet)" value={v.X} onChange={set("X")} />
        <Field label="Load power factor (lagging), 0 to 1" value={v.pf} onChange={set("pf")} />
        <Field label="Identical parallel cables per phase" value={v.n} onChange={set("n")} />
        <LinkButton label="Reset to worked-example values" onPress={() => { setPhases(3); setV(example); }} />
      </Card>

      <Card heading="CIRCUIT">
        <Diagram phases={phases} v={v} />
      </Card>

      <Card heading="RESULTS">
        {result ? (
          <>
            <Result name="Voltage drop ΔV" where="Lost along the cable, supply end to load end" value={result.drop} unit="V" />
            <Result name="Voltage drop" where="ΔV as a share of the supply voltage" value={result.percent} unit="%" />
            <Result name="Voltage at load end" where="At the load terminals (supply − ΔV)" value={result.loadVoltage} unit="V" />
          </>
        ) : (
          <Unavailable reason="V must be above 0, other values 0 or more, power factor above 0 and up to 1, and cables a whole number of at least 1." />
        )}
      </Card>

      <Formula
        lines={[
          "ΔV = f · (I/n) · L · (R·cosφ + X·sinφ)",
          "f = √3 three-phase, 2 single-phase (out and back)",
          "ΔV% = ΔV / V × 100",
        ]}
        assumes="balanced load at the cable end, current shared equally between parallel cables. R and X come from your own datasheet."
        notCovered="several loads along one cable, motor starting, cable temperature correction, mutual heating."
      />

      <ExampleCheck
        inputs="Three-phase, 600 V, 100 A, 150 m, R 0.32, X 0.08, pf 0.9, 1 cable"
        rows={[
          ["ΔV (V)", 8.39, test.drop],
          ["ΔV (%)", 1.4, test.percent],
          ["Load voltage (V)", 591.61, test.loadVoltage],
        ]}
      />
    </Screen>
  );
}

function Diagram({ phases, v }: { phases: 1 | 3; v: typeof example }) {
  const wires = phases === 3 ? [46, 62, 78] : [53, 71];
  const names = phases === 3 ? ["L1", "L2", "L3"] : ["L", "N"];
  const cables = Number(v.n);
  const top = cables > 1 ? `${v.n} parallel cables, each ${(Number(v.I) / cables).toFixed(1)} A` : `I = ${v.I} A`;
  return (
    <Svg viewBox="0 0 360 135" style={{ width: "100%", aspectRatio: 360 / 135 }}>
      <Rect x="8" y="26" width="56" height="72" rx="5" stroke={colors.muted} strokeWidth="2" fill="none" />
      <SvgText x="36" y="66" fill={colors.text} fontSize="11" textAnchor="middle">{v.V} V</SvgText>
      <Rect x="290" y="26" width="62" height="72" rx="5" stroke={colors.accent} strokeWidth="2" fill="none" />
      <SvgText x="321" y="59" fill={colors.text} fontSize="11" textAnchor="middle">Load</SvgText>
      <SvgText x="321" y="75" fill={colors.muted} fontSize="11" textAnchor="middle">pf {v.pf}</SvgText>
      {wires.map((y) => (
        <Line key={y} x1="64" y1={y} x2="290" y2={y} stroke={colors.muted} strokeWidth={cables > 1 ? 4 : 2} />
      ))}
      {wires.map((y, i) => (
        <SvgText key={names[i]} x="72" y={y - 3} fill={colors.muted} fontSize="11">{names[i]}</SvgText>
      ))}
      {/* double arrow showing where the drop happens */}
      <Path d="M66 94H288M72 90l-6 4 6 4M282 90l6 4-6 4" stroke={colors.accent} strokeWidth="2" fill="none" />
      <SvgText x="177" y="18" fill={colors.accent} fontSize="11" textAnchor="middle">{top}</SvgText>
      <SvgText x="177" y="116" fill={colors.text} fontSize="11" textAnchor="middle">
        ΔV = V source − V load, along {v.L} m of cable
      </SvgText>
      <SvgText x="177" y="130" fill={colors.muted} fontSize="11" textAnchor="middle">
        R = {v.R}, X = {v.X} Ω/km
      </SvgText>
    </Svg>
  );
}