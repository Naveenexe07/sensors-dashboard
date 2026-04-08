import { createContext, useContext, useEffect, useState, useRef, useCallback, type ReactNode } from "react";
import { initSensors, tickSensors, generateAlerts, createSensor, type Sensor, type AnomalyAlert, type NewSensorInput } from "@/lib/sensorData";

interface SensorContextValue {
  sensors: Sensor[];
  alerts: AnomalyAlert[];
  addSensor: (input: NewSensorInput) => void;
  removeSensor: (id: string) => void;
}

const SensorContext = createContext<SensorContextValue>({ sensors: [], alerts: [], addSensor: () => {}, removeSensor: () => {} });

export function useSensors() {
  return useContext(SensorContext);
}

export function SensorProvider({ children }: { children: ReactNode }) {
  const [sensors, setSensors] = useState<Sensor[]>(() => initSensors());
  const [alerts, setAlerts] = useState<AnomalyAlert[]>([]);
  const intervalRef = useRef<ReturnType<typeof setInterval>>();

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setSensors((prev) => {
        const next = tickSensors(prev);
        const newAlerts = generateAlerts(next);
        if (newAlerts.length > 0) {
          setAlerts((a) => [...newAlerts, ...a].slice(0, 50));
        }
        return next;
      });
    }, 2000);
    return () => clearInterval(intervalRef.current);
  }, []);

  const addSensor = useCallback((input: NewSensorInput) => {
    setSensors((prev) => [...prev, createSensor(input)]);
  }, []);

  const removeSensor = useCallback((id: string) => {
    setSensors((prev) => prev.filter((s) => s.id !== id));
  }, []);

  return (
    <SensorContext.Provider value={{ sensors, alerts, addSensor, removeSensor }}>
      {children}
    </SensorContext.Provider>
  );
}
