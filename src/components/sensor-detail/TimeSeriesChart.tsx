import { Sensor } from "@/lib/sensorData";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export function TimeSeriesChart({ sensor }: { sensor: Sensor }) {
  const data = sensor.history.map((r) => ({
    time: new Date(r.timestamp).toLocaleTimeString([], { minute: "2-digit", second: "2-digit" }),
    value: +r.value.toFixed(2),
  }));

  const strokeColor =
    sensor.status === "critical"
      ? "hsl(0, 75%, 55%)"
      : sensor.status === "warning"
      ? "hsl(35, 95%, 55%)"
      : "hsl(160, 100%, 45%)";

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <h3 className="text-xs font-display font-semibold tracking-wider text-foreground uppercase mb-3">
        Time Series — {sensor.id} ({sensor.unit})
      </h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="ts-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={strokeColor} stopOpacity={0.25} />
                <stop offset="100%" stopColor={strokeColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 15%, 14%)" />
            <XAxis
              dataKey="time"
              tick={{ fill: "hsl(215, 12%, 50%)", fontSize: 9, fontFamily: "'JetBrains Mono'" }}
              axisLine={{ stroke: "hsl(220, 15%, 18%)" }}
              tickLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fill: "hsl(215, 12%, 50%)", fontSize: 9, fontFamily: "'JetBrains Mono'" }}
              axisLine={{ stroke: "hsl(220, 15%, 18%)" }}
              tickLine={false}
              domain={["auto", "auto"]}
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
            />
            <ReferenceLine
              y={sensor.nominalMax}
              stroke="hsl(35, 95%, 55%)"
              strokeDasharray="4 4"
              strokeWidth={1}
              label={{ value: "MAX", position: "right", fill: "hsl(35, 95%, 55%)", fontSize: 9, fontFamily: "'JetBrains Mono'" }}
            />
            <ReferenceLine
              y={sensor.nominalMin}
              stroke="hsl(35, 95%, 55%)"
              strokeDasharray="4 4"
              strokeWidth={1}
              label={{ value: "MIN", position: "right", fill: "hsl(35, 95%, 55%)", fontSize: 9, fontFamily: "'JetBrains Mono'" }}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke={strokeColor}
              strokeWidth={2}
              fill="url(#ts-grad)"
              dot={false}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
