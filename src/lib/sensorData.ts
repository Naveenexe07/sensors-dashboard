export interface SensorReading {
  timestamp: number;
  value: number;
}

export interface Sensor {
  id: string;
  name: string;
  unit: string;
  zone: string;
  nominalMin: number;
  nominalMax: number;
  currentValue: number;
  status: "normal" | "warning" | "critical" | "failed";
  history: SensorReading[];
  reconstructionError: number;
  failureType?: "flatline" | "noise" | "timeout" | "drift_lock";
  failedAt?: number;
}

export interface AnomalyAlert {
  id: string;
  timestamp: number;
  severity: "low" | "medium" | "high" | "critical";
  sensorIds: string[];
  message: string;
  reconstructionError: number;
  type: "sensor_failure" | "cyber_physical" | "drift";
}

const SENSOR_DEFS = [
  { id: "PT-001", name: "Pressure Transmitter 1", unit: "PSI", zone: "Zone A", nominalMin: 45, nominalMax: 65 },
  { id: "FT-002", name: "Flow Rate Sensor", unit: "GPM", zone: "Zone A", nominalMin: 120, nominalMax: 180 },
  { id: "TT-003", name: "Temperature Probe 1", unit: "°C", zone: "Zone B", nominalMin: 60, nominalMax: 85 },
  { id: "VB-004", name: "Vibration Sensor", unit: "mm/s", zone: "Zone B", nominalMin: 0.5, nominalMax: 4.5 },
  { id: "LT-005", name: "Level Transmitter", unit: "%", zone: "Zone C", nominalMin: 30, nominalMax: 80 },
  { id: "PT-006", name: "Pressure Transmitter 2", unit: "PSI", zone: "Zone C", nominalMin: 90, nominalMax: 130 },
  { id: "TT-007", name: "Temperature Probe 2", unit: "°C", zone: "Zone D", nominalMin: 20, nominalMax: 45 },
  { id: "CT-008", name: "Current Transformer", unit: "A", zone: "Zone D", nominalMin: 12, nominalMax: 28 },
];

function generateHistory(min: number, max: number, points: number): SensorReading[] {
  const now = Date.now();
  const range = max - min;
  const mid = (min + max) / 2;
  const history: SensorReading[] = [];
  let value = mid;
  for (let i = points; i >= 0; i--) {
    value += (Math.random() - 0.5) * range * 0.08;
    value = Math.max(min - range * 0.05, Math.min(max + range * 0.05, value));
    history.push({ timestamp: now - i * 5000, value });
  }
  return history;
}

export interface NewSensorInput {
  id: string;
  name: string;
  unit: string;
  zone: string;
  nominalMin: number;
  nominalMax: number;
}

export function createSensor(input: NewSensorInput): Sensor {
  const history = generateHistory(input.nominalMin, input.nominalMax, 60);
  const currentValue = history[history.length - 1].value;
  return {
    ...input,
    currentValue,
    status: getStatus(currentValue, input.nominalMin, input.nominalMax),
    history,
    reconstructionError: Math.random() * 0.15,
  };
}

function getStatus(value: number, min: number, max: number): "normal" | "warning" | "critical" | "failed" {
  const range = max - min;
  if (value < min - range * 0.1 || value > max + range * 0.1) return "critical";
  if (value < min || value > max) return "warning";
  return "normal";
}

export function initSensors(): Sensor[] {
  return SENSOR_DEFS.map((def) => {
    const history = generateHistory(def.nominalMin, def.nominalMax, 60);
    const currentValue = history[history.length - 1].value;
    return {
      ...def,
      currentValue,
      status: getStatus(currentValue, def.nominalMin, def.nominalMax),
      history,
      reconstructionError: Math.random() * 0.3,
    };
  });
}

const FAILURE_TYPES: Array<"flatline" | "noise" | "timeout" | "drift_lock"> = [
  "flatline", "noise", "timeout", "drift_lock",
];

export function tickSensors(sensors: Sensor[]): Sensor[] {
  const anomalyChance = Math.random();
  const anomalySensor = anomalyChance > 0.97 ? Math.floor(Math.random() * sensors.length) : -1;

  return sensors.map((sensor, idx) => {
    // Random failure injection (~1% chance per tick, recovers after ~20s)
    if (!sensor.failureType && Math.random() > 0.99) {
      const ft = FAILURE_TYPES[Math.floor(Math.random() * FAILURE_TYPES.length)];
      return {
        ...sensor,
        status: "failed" as const,
        failureType: ft,
        failedAt: Date.now(),
        history: [...sensor.history.slice(-59), { timestamp: Date.now(), value: sensor.currentValue }],
        reconstructionError: Math.min(1, sensor.reconstructionError + 0.3),
      };
    }

    // Auto-recover after ~20s
    if (sensor.failureType && sensor.failedAt && Date.now() - sensor.failedAt > 20000) {
      const mid = (sensor.nominalMin + sensor.nominalMax) / 2;
      return {
        ...sensor,
        status: getStatus(mid, sensor.nominalMin, sensor.nominalMax),
        failureType: undefined,
        failedAt: undefined,
        currentValue: mid,
        history: [...sensor.history.slice(-59), { timestamp: Date.now(), value: mid }],
        reconstructionError: Math.max(0, sensor.reconstructionError - 0.1),
      };
    }

    // Simulate failure behavior
    if (sensor.failureType) {
      let newValue = sensor.currentValue;
      switch (sensor.failureType) {
        case "flatline":
          // Value stays frozen
          break;
        case "noise":
          newValue += (Math.random() - 0.5) * (sensor.nominalMax - sensor.nominalMin) * 0.8;
          break;
        case "timeout":
          // No new reading, repeat last value
          break;
        case "drift_lock":
          newValue += (sensor.nominalMax - sensor.nominalMin) * 0.02;
          break;
      }
      return {
        ...sensor,
        currentValue: newValue,
        status: "failed" as const,
        history: [...sensor.history.slice(-59), { timestamp: Date.now(), value: newValue }],
        reconstructionError: Math.min(1, sensor.reconstructionError + 0.02),
      };
    }

    const range = sensor.nominalMax - sensor.nominalMin;
    let drift = (Math.random() - 0.5) * range * 0.06;
    if (idx === anomalySensor) drift += range * 0.15 * (Math.random() > 0.5 ? 1 : -1);

    const newValue = sensor.currentValue + drift;
    const newReading: SensorReading = { timestamp: Date.now(), value: newValue };
    const history = [...sensor.history.slice(-59), newReading];
    const reError = idx === anomalySensor
      ? Math.min(1, sensor.reconstructionError + 0.2 + Math.random() * 0.3)
      : Math.max(0, sensor.reconstructionError + (Math.random() - 0.55) * 0.08);

    return {
      ...sensor,
      currentValue: newValue,
      status: getStatus(newValue, sensor.nominalMin, sensor.nominalMax),
      history,
      reconstructionError: reError,
    };
  });
}

export function generateAlerts(sensors: Sensor[]): AnomalyAlert[] {
  const alerts: AnomalyAlert[] = [];
  sensors.forEach((s) => {
    if (s.failureType) {
      alerts.push({
        id: `${s.id}-fail-${Date.now()}`,
        timestamp: Date.now(),
        severity: "critical",
        sensorIds: [s.id],
        message: `SENSOR FAILURE [${s.failureType.toUpperCase()}] on ${s.name}`,
        reconstructionError: s.reconstructionError,
        type: "sensor_failure",
      });
    } else if (s.reconstructionError > 0.6) {
      alerts.push({
        id: `${s.id}-${Date.now()}`,
        timestamp: Date.now(),
        severity: s.reconstructionError > 0.85 ? "critical" : s.reconstructionError > 0.7 ? "high" : "medium",
        sensorIds: [s.id],
        message: `Anomaly detected on ${s.name}: reconstruction error ${(s.reconstructionError * 100).toFixed(1)}%`,
        reconstructionError: s.reconstructionError,
        type: s.reconstructionError > 0.85 ? "cyber_physical" : "drift",
      });
    }
  });
  return alerts;
}
