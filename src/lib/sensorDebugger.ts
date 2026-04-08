import { Sensor } from "@/lib/sensorData";

export type DebugStepStatus = "pending" | "running" | "pass" | "fail" | "fixed";

export interface DebugStep {
  id: string;
  label: string;
  status: DebugStepStatus;
  detail?: string;
  startedAt?: number;
  completedAt?: number;
}

export interface DebugSession {
  id: string;
  sensorId: string;
  failureType: string;
  startedAt: number;
  completedAt?: number;
  outcome: "running" | "resolved" | "escalated";
  steps: DebugStep[];
}

const DIAGNOSTICS: Record<string, { steps: Omit<DebugStep, "status">[]; autoFix: boolean }> = {
  flatline: {
    steps: [
      { id: "ping", label: "Ping sensor hardware" },
      { id: "signal", label: "Check signal integrity" },
      { id: "buffer", label: "Flush data buffer" },
      { id: "calibrate", label: "Run zero-point calibration" },
      { id: "restart", label: "Soft restart transducer" },
    ],
    autoFix: true,
  },
  noise: {
    steps: [
      { id: "spectrum", label: "Analyze noise spectrum" },
      { id: "emi", label: "Check EMI interference" },
      { id: "ground", label: "Verify grounding loop" },
      { id: "filter", label: "Apply Kalman filter" },
      { id: "validate", label: "Validate signal-to-noise ratio" },
    ],
    autoFix: true,
  },
  timeout: {
    steps: [
      { id: "network", label: "Test network connectivity" },
      { id: "latency", label: "Measure round-trip latency" },
      { id: "protocol", label: "Verify Modbus/OPC-UA handshake" },
      { id: "watchdog", label: "Reset watchdog timer" },
      { id: "reconnect", label: "Force reconnection" },
    ],
    autoFix: true,
  },
  drift_lock: {
    steps: [
      { id: "range", label: "Check sensor range limits" },
      { id: "actuator", label: "Verify actuator feedback" },
      { id: "pid", label: "Analyze PID loop response" },
      { id: "setpoint", label: "Compare against setpoint" },
      { id: "override", label: "Apply manual override" },
    ],
    autoFix: false, // requires escalation
  },
};

export function createDebugSession(sensor: Sensor): DebugSession | null {
  const ft = sensor.failureType;
  if (!ft) return null;

  const diag = DIAGNOSTICS[ft];
  if (!diag) return null;

  return {
    id: `debug-${sensor.id}-${Date.now()}`,
    sensorId: sensor.id,
    failureType: ft,
    startedAt: Date.now(),
    outcome: "running",
    steps: diag.steps.map((s) => ({ ...s, status: "pending" as const })),
  };
}

export function tickDebugSession(session: DebugSession): DebugSession {
  if (session.outcome !== "running") return session;

  const steps = [...session.steps];
  const currentIdx = steps.findIndex((s) => s.status === "running");

  if (currentIdx >= 0) {
    // Complete current step
    const step = { ...steps[currentIdx] };
    const elapsed = Date.now() - (step.startedAt || Date.now());
    if (elapsed > 1500 + Math.random() * 1000) {
      // Most steps pass, some might fail
      const willFail = step.id === "emi" || step.id === "actuator" ? Math.random() > 0.5 : Math.random() > 0.85;
      step.status = willFail ? "fail" : "pass";
      step.completedAt = Date.now();
      step.detail = willFail
        ? getFailDetail(step.id)
        : getPassDetail(step.id);
      steps[currentIdx] = step;
    } else {
      return session;
    }
  }

  // Start next pending step
  const nextIdx = steps.findIndex((s) => s.status === "pending");
  if (nextIdx >= 0) {
    steps[nextIdx] = { ...steps[nextIdx], status: "running", startedAt: Date.now() };
    return { ...session, steps };
  }

  // All steps done — determine outcome
  const failedSteps = steps.filter((s) => s.status === "fail").length;
  const diag = DIAGNOSTICS[session.failureType];
  const canFix = diag?.autoFix && failedSteps <= 1;

  if (canFix) {
    // Mark failed steps as fixed
    const fixedSteps = steps.map((s) =>
      s.status === "fail" ? { ...s, status: "fixed" as const, detail: `${s.detail} → AUTO-REPAIRED` } : s
    );
    return { ...session, steps: fixedSteps, outcome: "resolved", completedAt: Date.now() };
  }

  return { ...session, outcome: "escalated", completedAt: Date.now() };
}

function getFailDetail(stepId: string): string {
  const details: Record<string, string> = {
    ping: "Hardware not responding (timeout 3000ms)",
    signal: "Signal amplitude below threshold: 0.02mV",
    buffer: "Buffer overflow detected, 1247 packets lost",
    calibrate: "Zero-point offset: +2.4σ from baseline",
    restart: "Restart failed: firmware locked",
    spectrum: "60Hz harmonic detected at -12dB",
    emi: "EMI source detected: 2.4GHz interference",
    ground: "Ground loop impedance: 4.7Ω (max: 1.0Ω)",
    filter: "SNR below Kalman convergence threshold",
    validate: "SNR: 3.2dB (minimum: 12dB)",
    network: "Packet loss: 47% over last 60s",
    latency: "RTT: 2340ms (max: 500ms)",
    protocol: "Modbus CRC mismatch on register 40001",
    watchdog: "Watchdog counter overflow",
    reconnect: "Connection refused by remote PLC",
    range: "Sensor output: 22.4mA (max: 20mA)",
    actuator: "Actuator feedback deviation: 12.3°",
    pid: "PID oscillation detected: period 4.2s",
    setpoint: "Setpoint drift: +8.4% from target",
    override: "Manual override rejected: safety interlock",
  };
  return details[stepId] || "Diagnostic check failed";
}

function getPassDetail(stepId: string): string {
  const details: Record<string, string> = {
    ping: "Response time: 12ms — OK",
    signal: "Signal integrity: 98.2% — nominal",
    buffer: "Buffer cleared: 0 packets pending",
    calibrate: "Zero-point offset: 0.01σ — within spec",
    restart: "Soft restart completed in 340ms",
    spectrum: "No anomalous frequencies detected",
    emi: "EMI levels nominal: -68dBm",
    ground: "Ground impedance: 0.3Ω — within spec",
    filter: "Kalman filter converged in 12 iterations",
    validate: "SNR: 34.7dB — excellent",
    network: "Packet loss: 0.01% — nominal",
    latency: "RTT: 23ms — nominal",
    protocol: "Modbus handshake verified on all registers",
    watchdog: "Watchdog timer reset successfully",
    reconnect: "Connection established to PLC",
    range: "Output: 12.3mA — within 4-20mA range",
    actuator: "Actuator feedback aligned: ±0.2°",
    pid: "PID response stable: no oscillation",
    setpoint: "Setpoint tracking: ±0.1% of target",
    override: "Override applied successfully",
  };
  return details[stepId] || "Check passed";
}
