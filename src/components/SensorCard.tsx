import { Sensor } from "@/lib/sensorData";
import { Area, AreaChart, ResponsiveContainer } from "recharts";
import { AlertTriangle, Radio, Wifi, WifiOff } from "lucide-react";

const statusColors = {
  normal: "text-primary border-primary/20 glow-primary",
  warning: "text-warning border-warning/30 glow-warning",
  critical: "text-destructive border-destructive/30 glow-critical",
  failed: "text-destructive border-destructive/50 glow-critical",
};

const statusDot = {
  normal: "bg-primary",
  warning: "bg-warning",
  critical: "bg-destructive animate-pulse",
  failed: "bg-destructive animate-pulse",
};

const chartStroke = {
  normal: "hsl(160, 100%, 45%)",
  warning: "hsl(35, 95%, 55%)",
  critical: "hsl(0, 75%, 55%)",
  failed: "hsl(0, 75%, 55%)",
};

const chartFill = {
  normal: "hsl(160, 100%, 45%)",
  warning: "hsl(35, 95%, 55%)",
  critical: "hsl(0, 75%, 55%)",
  failed: "hsl(0, 75%, 55%)",
};

const failureLabels: Record<string, { label: string; icon: typeof AlertTriangle }> = {
  flatline: { label: "FLATLINE", icon: Radio },
  noise: { label: "NOISE", icon: Wifi },
  timeout: { label: "TIMEOUT", icon: WifiOff },
  drift_lock: { label: "DRIFT LOCK", icon: AlertTriangle },
};

export function SensorCard({ sensor }: { sensor: Sensor }) {
  const data = sensor.history.slice(-30).map((r) => ({ v: r.value }));
  const isFailed = sensor.status === "failed";
  const failInfo = sensor.failureType ? failureLabels[sensor.failureType] : null;

  return (
    <div className={`relative rounded-lg border bg-card p-3 transition-all ${statusColors[sensor.status]} ${isFailed ? "animate-pulse-slow" : ""}`}>
      {/* Failure overlay stripe */}
      {isFailed && (
        <div className="absolute inset-0 rounded-lg overflow-hidden pointer-events-none">
          <div className="absolute inset-0 bg-destructive/5" />
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-destructive animate-pulse" />
        </div>
      )}

      <div className="flex items-center justify-between mb-1 relative">
        <div className="flex items-center gap-2">
          <div className={`h-1.5 w-1.5 rounded-full ${statusDot[sensor.status]}`} />
          <span className="text-[10px] font-mono text-muted-foreground tracking-wider">{sensor.id}</span>
        </div>
        {isFailed && failInfo ? (
          <div className="flex items-center gap-1 bg-destructive/20 border border-destructive/40 rounded px-1.5 py-0.5">
            <failInfo.icon className="h-2.5 w-2.5 text-destructive" />
            <span className="text-[8px] font-mono text-destructive font-bold tracking-widest">{failInfo.label}</span>
          </div>
        ) : (
          <span className="text-[10px] font-mono text-muted-foreground">{sensor.zone}</span>
        )}
      </div>

      <div className="mb-1">
        <span className={`text-xl font-display font-bold tabular-nums ${isFailed ? "text-destructive" : ""}`}>
          {isFailed && sensor.failureType === "timeout" ? "—" : sensor.currentValue.toFixed(1)}
        </span>
        <span className="text-xs text-muted-foreground ml-1">{sensor.unit}</span>
      </div>

      <div className="text-[10px] text-muted-foreground truncate mb-2">{sensor.name}</div>

      <div className="h-10 relative">
        {isFailed && (
          <div className="absolute inset-0 flex items-center justify-center z-10">
            <span className="text-[8px] font-mono text-destructive/60 bg-card/80 px-2 py-0.5 rounded tracking-widest">
              {sensor.failureType === "flatline" ? "SIGNAL FROZEN" :
               sensor.failureType === "noise" ? "ERRATIC SIGNAL" :
               sensor.failureType === "timeout" ? "NO DATA" :
               "LOCKED DRIFT"}
            </span>
          </div>
        )}
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id={`grad-${sensor.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={chartFill[sensor.status]} stopOpacity={0.3} />
                <stop offset="100%" stopColor={chartFill[sensor.status]} stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area
              type="monotone"
              dataKey="v"
              stroke={chartStroke[sensor.status]}
              strokeWidth={1.5}
              fill={`url(#grad-${sensor.id})`}
              dot={false}
              isAnimationActive={false}
              strokeDasharray={isFailed ? "4 2" : undefined}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="flex justify-between text-[9px] text-muted-foreground font-mono mt-1">
        <span>RE: {(sensor.reconstructionError * 100).toFixed(1)}%</span>
        <span>{sensor.nominalMin}–{sensor.nominalMax} {sensor.unit}</span>
      </div>
    </div>
  );
}
