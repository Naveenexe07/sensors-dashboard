import { ShapValue } from "@/lib/sensorAnalytics";
import { Bar, BarChart, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";

export function ShapBreakdown({ shapValues, sensorId }: { shapValues: ShapValue[]; sensorId: string }) {
  const top = shapValues.slice(0, 10);
  const data = top.map((sv) => ({
    name: sv.feature,
    value: +sv.value.toFixed(3),
  }));

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <h3 className="text-xs font-display font-semibold tracking-wider text-foreground uppercase mb-1">
        SHAP Feature Attribution — {sensorId}
      </h3>
      <p className="text-[10px] text-muted-foreground font-mono mb-3">
        Positive = pushes toward anomaly · Negative = pushes toward normal
      </p>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 10, right: 10 }}>
            <XAxis
              type="number"
              tick={{ fill: "hsl(215, 12%, 50%)", fontSize: 9, fontFamily: "'JetBrains Mono'" }}
              axisLine={{ stroke: "hsl(220, 15%, 18%)" }}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="name"
              tick={{ fill: "hsl(215, 12%, 50%)", fontSize: 9, fontFamily: "'JetBrains Mono'" }}
              axisLine={{ stroke: "hsl(220, 15%, 18%)" }}
              tickLine={false}
              width={100}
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
              formatter={(v: number) => [v.toFixed(3), "SHAP value"]}
            />
            <Bar dataKey="value" radius={[0, 3, 3, 0]} barSize={16}>
              {data.map((entry, i) => (
                <Cell
                  key={i}
                  fill={entry.value > 0 ? "hsl(0, 75%, 55%)" : "hsl(200, 95%, 55%)"}
                  fillOpacity={0.8}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
