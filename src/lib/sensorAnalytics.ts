import { Sensor } from "@/lib/sensorData";

// Simulated SHAP values showing which correlated sensors contribute to this sensor's anomaly score
export interface ShapValue {
  feature: string;
  value: number; // positive = pushes toward anomaly, negative = pushes toward normal
}

// Generate simulated SHAP values for a sensor based on all sensors
export function generateShapValues(sensor: Sensor, allSensors: Sensor[]): ShapValue[] {
  const features: ShapValue[] = [];

  // Self reconstruction error contribution
  features.push({
    feature: `${sensor.id} deviation`,
    value: (sensor.reconstructionError - 0.3) * 2,
  });

  // Correlations with other sensors in same zone
  allSensors
    .filter((s) => s.id !== sensor.id)
    .forEach((s) => {
      const sameZone = s.zone === sensor.zone;
      const correlation = sameZone ? 0.7 + Math.random() * 0.3 : Math.random() * 0.4;
      const deviation = (s.currentValue - (s.nominalMin + s.nominalMax) / 2) / (s.nominalMax - s.nominalMin);
      features.push({
        feature: `${s.id} corr`,
        value: deviation * correlation * (sensor.reconstructionError > 0.5 ? 1.5 : 0.5),
      });
    });

  // Add physics-based features
  features.push({
    feature: "Temporal drift",
    value: (Math.random() - 0.3) * sensor.reconstructionError,
  });
  features.push({
    feature: "Cross-zone coherence",
    value: (Math.random() - 0.5) * 0.4,
  });

  return features.sort((a, b) => Math.abs(b.value) - Math.abs(a.value));
}

// Generate a correlation matrix between sensors
export function generateCorrelationMatrix(sensors: Sensor[]): { ids: string[]; matrix: number[][] } {
  const ids = sensors.map((s) => s.id);
  const n = sensors.length;
  const matrix: number[][] = [];

  for (let i = 0; i < n; i++) {
    matrix[i] = [];
    for (let j = 0; j < n; j++) {
      if (i === j) {
        matrix[i][j] = 1;
      } else if (j < i) {
        matrix[i][j] = matrix[j][i];
      } else {
        const sameZone = sensors[i].zone === sensors[j].zone;
        const base = sameZone ? 0.6 + Math.random() * 0.35 : -0.2 + Math.random() * 0.6;
        // Anomalous sensors show decorrelation
        const anomalyPenalty =
          (sensors[i].reconstructionError > 0.5 || sensors[j].reconstructionError > 0.5)
            ? -0.2 - Math.random() * 0.3
            : 0;
        matrix[i][j] = Math.max(-1, Math.min(1, base + anomalyPenalty));
      }
    }
  }

  return { ids, matrix };
}
