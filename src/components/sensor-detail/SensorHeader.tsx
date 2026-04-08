import { Sensor } from "@/lib/sensorData";

const statusBadge: Record<string, string> = {
  normal: "bg-primary/15 text-primary border-primary/30",
  warning: "bg-warning/15 text-warning border-warning/30",
  critical: "bg-destructive/15 text-destructive border-destructive/30",
  failed: "bg-destructive/20 text-destructive border-destructive/50 animate-pulse",
};

export function SensorHeader({ sensor }: { sensor: Sensor }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h2 className="text-lg font-display font-bold tracking-wide">{sensor.id}</h2>
            <span className={`text-[10px] font-mono px-2 py-0.5 rounded border uppercase tracking-widest ${statusBadge[sensor.status] || statusBadge.normal}`}>
              {sensor.status}{sensor.failureType ? ` — ${sensor.failureType.toUpperCase()}` : ""}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">{sensor.name}</p>
          <p className="text-[10px] font-mono text-muted-foreground mt-1">{sensor.zone}</p>
        </div>

        <div className="grid grid-cols-3 gap-6 text-right">
          <div>
            <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">Current</p>
            <p className="text-xl font-display font-bold tabular-nums">{sensor.currentValue.toFixed(2)}<span className="text-xs text-muted-foreground ml-1">{sensor.unit}</span></p>
          </div>
          <div>
            <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">Nominal</p>
            <p className="text-sm font-mono tabular-nums">{sensor.nominalMin} – {sensor.nominalMax} {sensor.unit}</p>
          </div>
          <div>
            <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">Recon. Error</p>
            <p className={`text-xl font-display font-bold tabular-nums ${sensor.reconstructionError > 0.6 ? "text-destructive" : sensor.reconstructionError > 0.4 ? "text-warning" : "text-primary"}`}>
              {(sensor.reconstructionError * 100).toFixed(1)}%
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
