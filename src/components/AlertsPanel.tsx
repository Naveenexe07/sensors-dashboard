import { AnomalyAlert } from "@/lib/sensorData";
import { AlertTriangle, Shield, TrendingDown } from "lucide-react";

const severityStyles = {
  low: "border-muted text-muted-foreground",
  medium: "border-warning/30 text-warning",
  high: "border-warning/50 text-warning",
  critical: "border-destructive/50 text-destructive glow-critical",
};

const typeIcons = {
  sensor_failure: AlertTriangle,
  cyber_physical: Shield,
  drift: TrendingDown,
};

const typeLabels = {
  sensor_failure: "SENSOR",
  cyber_physical: "CYBER-PHYSICAL",
  drift: "DRIFT",
};

export function AlertsPanel({ alerts }: { alerts: AnomalyAlert[] }) {
  const sorted = [...alerts].sort((a, b) => b.timestamp - a.timestamp).slice(0, 8);

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs font-display font-semibold tracking-wider text-foreground uppercase">
          Active Anomalies
        </h3>
        <span className="text-[10px] font-mono text-muted-foreground">
          {alerts.length} alert{alerts.length !== 1 ? "s" : ""}
        </span>
      </div>

      <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
        {sorted.length === 0 && (
          <div className="text-center py-8 text-muted-foreground text-xs font-mono">
            <Shield className="h-6 w-6 mx-auto mb-2 opacity-40" />
            No anomalies detected
          </div>
        )}
        {sorted.map((alert) => {
          const Icon = typeIcons[alert.type];
          return (
            <div key={alert.id} className={`rounded border p-2.5 ${severityStyles[alert.severity]}`}>
              <div className="flex items-center gap-2 mb-1">
                <Icon className="h-3 w-3 shrink-0" />
                <span className="text-[9px] font-mono tracking-widest">{typeLabels[alert.type]}</span>
                <span className="ml-auto text-[9px] font-mono opacity-60">
                  {new Date(alert.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <p className="text-[11px] leading-tight">{alert.message}</p>
              <div className="flex gap-2 mt-1">
                {alert.sensorIds.map((id) => (
                  <span key={id} className="text-[9px] font-mono bg-secondary px-1.5 py-0.5 rounded">{id}</span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
