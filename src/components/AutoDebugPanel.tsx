import { useEffect, useState } from "react";
import { useSensors } from "@/context/SensorContext";
import { createDebugSession, tickDebugSession, type DebugSession, type DebugStepStatus } from "@/lib/sensorDebugger";
import { Bug, CheckCircle2, AlertTriangle, Loader2, Circle, Wrench, ChevronDown, ChevronRight } from "lucide-react";

const stepIcons: Record<DebugStepStatus, typeof Circle> = {
  pending: Circle,
  running: Loader2,
  pass: CheckCircle2,
  fail: AlertTriangle,
  fixed: Wrench,
};

const stepColors: Record<DebugStepStatus, string> = {
  pending: "text-muted-foreground",
  running: "text-accent animate-spin",
  pass: "text-primary",
  fail: "text-destructive",
  fixed: "text-warning",
};

const outcomeStyles = {
  running: { bg: "border-accent/30", label: "DIAGNOSING", color: "text-accent" },
  resolved: { bg: "border-primary/30", label: "RESOLVED", color: "text-primary" },
  escalated: { bg: "border-warning/30", label: "ESCALATED", color: "text-warning" },
};

export function AutoDebugPanel() {
  const { sensors } = useSensors();
  const [sessions, setSessions] = useState<DebugSession[]>([]);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  // Detect new failures and create debug sessions
  useEffect(() => {
    const failedSensors = sensors.filter((s) => s.status === "failed" && s.failureType);
    failedSensors.forEach((sensor) => {
      setSessions((prev) => {
        const hasActive = prev.some(
          (s) => s.sensorId === sensor.id && s.outcome === "running"
        );
        if (hasActive) return prev;
        const session = createDebugSession(sensor);
        if (!session) return prev;
        setExpanded((e) => new Set(e).add(session.id));
        return [session, ...prev].slice(0, 20);
      });
    });
  }, [sensors]);

  // Tick running sessions
  useEffect(() => {
    const hasRunning = sessions.some((s) => s.outcome === "running");
    if (!hasRunning) return;

    const interval = setInterval(() => {
      setSessions((prev) =>
        prev.map((s) => (s.outcome === "running" ? tickDebugSession(s) : s))
      );
    }, 800);

    return () => clearInterval(interval);
  }, [sessions]);

  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const runningCount = sessions.filter((s) => s.outcome === "running").length;
  const resolvedCount = sessions.filter((s) => s.outcome === "resolved").length;

  if (sessions.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-card p-4">
        <div className="flex items-center gap-2 mb-2">
          <Bug className="h-4 w-4 text-primary" />
          <h3 className="text-xs font-display font-semibold tracking-wider text-foreground uppercase">Auto-Debugger</h3>
        </div>
        <div className="text-center py-6 text-muted-foreground">
          <Wrench className="h-5 w-5 mx-auto mb-2 opacity-40" />
          <p className="text-[10px] font-mono">No diagnostic sessions — all sensors nominal</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Bug className="h-4 w-4 text-primary" />
          <h3 className="text-xs font-display font-semibold tracking-wider text-foreground uppercase">Auto-Debugger</h3>
        </div>
        <div className="flex gap-3 text-[9px] font-mono text-muted-foreground">
          {runningCount > 0 && (
            <span className="flex items-center gap-1">
              <Loader2 className="h-2.5 w-2.5 text-accent animate-spin" /> {runningCount} active
            </span>
          )}
          {resolvedCount > 0 && (
            <span className="flex items-center gap-1">
              <CheckCircle2 className="h-2.5 w-2.5 text-primary" /> {resolvedCount} resolved
            </span>
          )}
        </div>
      </div>

      <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
        {sessions.map((session) => {
          const isOpen = expanded.has(session.id);
          const style = outcomeStyles[session.outcome];
          const completedSteps = session.steps.filter((s) => s.status !== "pending" && s.status !== "running").length;

          return (
            <div key={session.id} className={`rounded border ${style.bg} bg-secondary/30 overflow-hidden`}>
              <button
                onClick={() => toggle(session.id)}
                className="w-full flex items-center gap-2 p-2.5 text-left hover:bg-secondary/50 transition-colors"
              >
                {isOpen ? <ChevronDown className="h-3 w-3 text-muted-foreground shrink-0" /> : <ChevronRight className="h-3 w-3 text-muted-foreground shrink-0" />}
                <span className="text-[10px] font-mono font-bold">{session.sensorId}</span>
                <span className="text-[9px] font-mono text-muted-foreground uppercase">{session.failureType}</span>
                <span className="ml-auto flex items-center gap-2">
                  <span className="text-[8px] font-mono text-muted-foreground">{completedSteps}/{session.steps.length}</span>
                  <span className={`text-[8px] font-mono font-bold tracking-widest ${style.color}`}>{style.label}</span>
                </span>
              </button>

              {isOpen && (
                <div className="px-3 pb-3 space-y-1.5">
                  {/* Progress bar */}
                  <div className="h-1 bg-secondary rounded-full overflow-hidden mb-2">
                    <div
                      className="h-full bg-primary rounded-full transition-all duration-500"
                      style={{ width: `${(completedSteps / session.steps.length) * 100}%` }}
                    />
                  </div>

                  {session.steps.map((step) => {
                    const Icon = stepIcons[step.status];
                    return (
                      <div key={step.id} className="flex items-start gap-2">
                        <Icon className={`h-3 w-3 mt-0.5 shrink-0 ${stepColors[step.status]}`} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] font-mono ${step.status === "pending" ? "text-muted-foreground" : "text-foreground"}`}>
                              {step.label}
                            </span>
                            {step.status === "running" && (
                              <span className="text-[8px] font-mono text-accent animate-pulse">executing...</span>
                            )}
                          </div>
                          {step.detail && (
                            <p className={`text-[9px] font-mono mt-0.5 ${
                              step.status === "fail" ? "text-destructive" :
                              step.status === "fixed" ? "text-warning" :
                              "text-muted-foreground"
                            }`}>
                              {step.detail}
                            </p>
                          )}
                        </div>
                        {step.completedAt && step.startedAt && (
                          <span className="text-[8px] font-mono text-muted-foreground shrink-0">
                            {((step.completedAt - step.startedAt) / 1000).toFixed(1)}s
                          </span>
                        )}
                      </div>
                    );
                  })}

                  {session.outcome === "resolved" && (
                    <div className="mt-2 rounded bg-primary/10 border border-primary/20 p-2 flex items-center gap-2">
                      <CheckCircle2 className="h-3 w-3 text-primary shrink-0" />
                      <span className="text-[9px] font-mono text-primary">All issues resolved — sensor returning to normal operation</span>
                    </div>
                  )}
                  {session.outcome === "escalated" && (
                    <div className="mt-2 rounded bg-warning/10 border border-warning/20 p-2 flex items-center gap-2">
                      <AlertTriangle className="h-3 w-3 text-warning shrink-0" />
                      <span className="text-[9px] font-mono text-warning">Auto-repair failed — escalated to operator for manual intervention</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
