import { Sensor } from "@/lib/sensorData";
import { Bar, BarChart, Cell, ReferenceLine, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";

const THRESHOLD = 0.6;

export function ReconstructionErrorChart({ sensors }: { sensors: Sensor[] }) {
  const data = sensors.map((s) => ({
    name: s.id,
    error: +(s.reconstructionError * 100).toFixed(1),
    status: s.reconstructionError > 0.85 ? "critical" : s.reconstructionError > THRESHOLD ? "warning" : "normal",
  }));

  const colorMap = {
    normal: "hsl(160, 100%, 45%)",
    warning: "hsl(35, 95%, 55%)",
    critical: "hsl(0, 75%, 55%)",
  };

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs font-display font-semibold tracking-wider text-foreground uppercase">
          Reconstruction Error — Autoencoder
        </h3>
        <div className="flex items-center gap-1">
          <div className="h-[2px] w-4 bg-destructive" />
          <span className="text-[9px] text-muted-foreground font-mono">τ = {THRESHOLD * 100}%</span>
        </div>
      </div>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barSize={20}>
            <XAxis
              dataKey="name"
              tick={{ fill: "hsl(215, 12%, 50%)", fontSize: 9, fontFamily: "'JetBrains Mono'" }}
              axisLine={{ stroke: "hsl(220, 15%, 18%)" }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "hsl(215, 12%, 50%)", fontSize: 9, fontFamily: "'JetBrains Mono'" }}
              axisLine={{ stroke: "hsl(220, 15%, 18%)" }}
              tickLine={false}
              domain={[0, 100]}
              unit="%"
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(220, 18%, 10%)",
                border: "1px solid hsl(220, 15%, 18%)",
                borderRadius: "6px",
                fontFamily: "'JetBrains Mono'",
                fontSize: 11,
                color: "hsl(210, 20%, 88%)",
              }}
              formatter={(value: number) => [`${value}%`, "Error"]}
            />
            <ReferenceLine y={THRESHOLD * 100} stroke="hsl(0, 75%, 55%)" strokeDasharray="4 4" strokeWidth={1.5} />
            <Bar dataKey="error" radius={[3, 3, 0, 0]}>
              {data.map((entry, index) => (
                <Cell key={index} fill={colorMap[entry.status as keyof typeof colorMap]} fillOpacity={0.85} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
