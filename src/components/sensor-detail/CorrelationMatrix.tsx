import { useMemo } from "react";

interface CorrelationData {
  ids: string[];
  matrix: number[][];
}

function getColor(value: number): string {
  if (value >= 0.8) return "hsl(160, 100%, 45%)";
  if (value >= 0.5) return "hsl(160, 80%, 35%)";
  if (value >= 0.2) return "hsl(160, 50%, 25%)";
  if (value >= -0.2) return "hsl(220, 15%, 15%)";
  if (value >= -0.5) return "hsl(0, 50%, 25%)";
  return "hsl(0, 75%, 40%)";
}

export function CorrelationMatrix({ data, highlightId }: { data: CorrelationData; highlightId: string }) {
  const highlightIdx = data.ids.indexOf(highlightId);
  const cellSize = useMemo(() => Math.min(36, 280 / data.ids.length), [data.ids.length]);

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <h3 className="text-xs font-display font-semibold tracking-wider text-foreground uppercase mb-1">
        Sensor Correlation Matrix
      </h3>
      <p className="text-[10px] text-muted-foreground font-mono mb-3">
        Pearson correlation between sensor pairs · Highlighted: {highlightId}
      </p>

      <div className="overflow-x-auto">
        <div className="inline-block">
          {/* Column headers */}
          <div className="flex" style={{ marginLeft: cellSize + 8 }}>
            {data.ids.map((id, j) => (
              <div
                key={id}
                className={`text-[8px] font-mono text-center ${j === highlightIdx ? "text-primary font-bold" : "text-muted-foreground"}`}
                style={{ width: cellSize, minWidth: cellSize }}
              >
                {id.split("-")[0]}
                <br />
                {id.split("-")[1]}
              </div>
            ))}
          </div>

          {/* Rows */}
          {data.matrix.map((row, i) => (
            <div key={data.ids[i]} className="flex items-center gap-1">
              <div
                className={`text-[8px] font-mono text-right pr-1 ${i === highlightIdx ? "text-primary font-bold" : "text-muted-foreground"}`}
                style={{ width: cellSize + 4, minWidth: cellSize + 4 }}
              >
                {data.ids[i]}
              </div>
              {row.map((val, j) => {
                const isHighlight = i === highlightIdx || j === highlightIdx;
                return (
                  <div
                    key={j}
                    className={`rounded-sm flex items-center justify-center transition-all ${isHighlight ? "ring-1 ring-primary/40" : ""}`}
                    style={{
                      width: cellSize,
                      height: cellSize,
                      minWidth: cellSize,
                      backgroundColor: getColor(val),
                    }}
                    title={`${data.ids[i]} × ${data.ids[j]}: ${val.toFixed(2)}`}
                  >
                    <span className="text-[7px] font-mono text-foreground/70">
                      {val.toFixed(1)}
                    </span>
                  </div>
                );
              })}
            </div>
          ))}

          {/* Legend */}
          <div className="flex items-center gap-2 mt-3 text-[8px] font-mono text-muted-foreground">
            <span>-1.0</span>
            <div className="flex h-3 rounded-sm overflow-hidden">
              {["hsl(0, 75%, 40%)", "hsl(0, 50%, 25%)", "hsl(220, 15%, 15%)", "hsl(160, 50%, 25%)", "hsl(160, 80%, 35%)", "hsl(160, 100%, 45%)"].map(
                (c) => (
                  <div key={c} style={{ backgroundColor: c, width: 20, height: 12 }} />
                )
              )}
            </div>
            <span>+1.0</span>
          </div>
        </div>
      </div>
    </div>
  );
}
