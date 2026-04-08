import { Sensor } from "@/lib/sensorData";
import { Activity, AlertTriangle, Clock, Cpu, Database, XCircle } from "lucide-react";

export function SystemStatus({ sensors }: { sensors: Sensor[] }) {
  const normalCount = sensors.filter((s) => s.status === "normal").length;
  const warningCount = sensors.filter((s) => s.status === "warning").length;
  const criticalCount = sensors.filter((s) => s.status === "critical").length;
  const failedCount = sensors.filter((s) => s.status === "failed").length;
  const onlineCount = sensors.length - failedCount;
  const avgError = sensors.reduce((acc, s) => acc + s.reconstructionError, 0) / sensors.length;

  const failedSensors = sensors.filter((s) => s.status === "failed");

  const stats = [
    {
      label: "Sensors Online",
      value: `${onlineCount}/${sensors.length}`,
      icon: Activity,
      accent: failedCount > 0 ? "text-destructive" : "text-primary",
    },
    {
      label: "Failures",
      value: failedCount.toString(),
      icon: XCircle,
      accent: failedCount > 0 ? "text-destructive" : "text-primary",
    },
    {
      label: "Avg Recon. Error",
      value: `${(avgError * 100).toFixed(1)}%`,
      icon: Cpu,
      accent: avgError > 0.4 ? "text-warning" : "text-primary",
    },
    {
      label: "Model Latency",
      value: `${(12 + Math.random() * 8).toFixed(0)}ms`,
      icon: Clock,
      accent: "text-accent",
    },
  ];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={`rounded-lg border bg-card p-3 ${
              stat.label === "Failures" && failedCount > 0
                ? "border-destructive/40 glow-critical"
                : "border-border"
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <stat.icon className={`h-3.5 w-3.5 ${stat.accent}`} />
              <span className="text-[10px] text-muted-foreground font-mono tracking-wider uppercase">{stat.label}</span>
            </div>
            <span className={`text-lg font-display font-bold ${stat.label === "Failures" && failedCount > 0 ? "text-destructive" : ""}`}>
              {stat.value}
            </span>
          </div>
        ))}
      </div>

      {/* Failure banner */}
      {failedCount > 0 && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 flex items-start gap-3 glow-critical">
          <AlertTriangle className="h-4 w-4 text-destructive shrink-0 mt-0.5 animate-pulse" />
          <div className="min-w-0">
            <p className="text-[11px] font-mono font-bold text-destructive tracking-wider uppercase">
              {failedCount} Sensor Failure{failedCount > 1 ? "s" : ""} Detected
            </p>
            <div className="flex flex-wrap gap-2 mt-1.5">
              {failedSensors.map((s) => (
                <span
                  key={s.id}
                  className="text-[9px] font-mono bg-destructive/20 text-destructive border border-destructive/30 px-2 py-0.5 rounded flex items-center gap-1"
                >
                  <span className="h-1 w-1 rounded-full bg-destructive animate-pulse" />
                  {s.id} — {s.failureType?.toUpperCase()}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-4 text-[10px] font-mono text-muted-foreground">
        <span className="flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" /> {normalCount} Normal
        </span>
        <span className="flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-warning" /> {warningCount} Warning
        </span>
        <span className="flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-destructive animate-pulse" /> {criticalCount} Critical
        </span>
        {failedCount > 0 && (
          <span className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-destructive ring-2 ring-destructive/30 animate-pulse" /> {failedCount} Failed
          </span>
        )}
      </div>
    </div>
  );
}
