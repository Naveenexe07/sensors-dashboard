import { getSensorBuildSpec } from "@/lib/sensorBuildSpecs";
import { useMemo } from "react";
import {
  Factory,
  Cpu,
  Calendar,
  Shield,
  Thermometer,
  Zap,
  MapPin,
  FileText,
  Gauge,
  Clock,
  Wrench,
  Award,
} from "lucide-react";

export function SensorBuildInfo({ sensorId }: { sensorId: string }) {
  const spec = useMemo(() => getSensorBuildSpec(sensorId), [sensorId]);

  const calDue = new Date(spec.nextCalibration) < new Date();
  const warrantyExpired = new Date(spec.warrantyExpiry) < new Date();

  return (
    <div className="rounded-lg border border-border bg-card p-4 space-y-4">
      <h3 className="text-xs font-display font-semibold tracking-wider text-foreground uppercase">
        Build Specifications
      </h3>

      {/* Identity */}
      <Section title="Identity & Hardware">
        <Row icon={Factory} label="Manufacturer" value={spec.manufacturer} />
        <Row icon={Cpu} label="Model" value={spec.model} />
        <Row icon={FileText} label="Serial Number" value={spec.serialNumber} mono />
        <Row icon={Cpu} label="Firmware" value={spec.firmwareVersion} mono />
        <Row icon={Wrench} label="Hardware Rev" value={spec.hardwareRevision} />
      </Section>

      {/* Comms */}
      <Section title="Communication">
        <Row icon={Zap} label="Protocol" value={spec.protocol} />
        <Row icon={Zap} label="Output Signal" value={spec.outputSignal} />
        <Row icon={Zap} label="Supply Voltage" value={spec.supplyVoltage} />
      </Section>

      {/* Performance */}
      <Section title="Performance">
        <Row icon={Gauge} label="Accuracy" value={spec.accuracy} highlight />
        <Row icon={Clock} label="Response Time" value={spec.responseTime} />
        <Row icon={Thermometer} label="Operating Temp" value={spec.operatingTemp} />
        <Row icon={Shield} label="IP Rating" value={spec.ipRating} />
        <Row icon={Clock} label="MTBF" value={spec.mtbf} />
      </Section>

      {/* Materials */}
      <Section title="Construction">
        <Row icon={Wrench} label="Wetted Material" value={spec.materialWetted} />
        <Row icon={Wrench} label="Process Connection" value={spec.processConnection} />
      </Section>

      {/* Calibration */}
      <Section title="Calibration & Maintenance">
        <Row icon={Calendar} label="Install Date" value={spec.installDate} />
        <Row icon={Calendar} label="Last Calibration" value={spec.lastCalibration} />
        <Row
          icon={Calendar}
          label="Next Calibration"
          value={spec.nextCalibration}
          alert={calDue}
          alertLabel="OVERDUE"
        />
        <Row
          icon={Award}
          label="Warranty Expiry"
          value={spec.warrantyExpiry}
          alert={warrantyExpired}
          alertLabel="EXPIRED"
        />
      </Section>

      {/* Certifications */}
      <Section title="Certifications">
        <div className="flex flex-wrap gap-1.5 mt-1">
          {spec.certifications.map((cert) => (
            <span
              key={cert}
              className="text-[9px] font-mono bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded"
            >
              {cert}
            </span>
          ))}
        </div>
      </Section>

      {/* Location */}
      <Section title="Physical Location">
        <Row icon={MapPin} label="Coordinates" value={`${spec.location.lat.toFixed(4)}°N, ${Math.abs(spec.location.lng).toFixed(4)}°W`} mono />
        <Row icon={MapPin} label="Elevation" value={spec.location.elevation} />
      </Section>

      {/* Notes */}
      {spec.notes && (
        <div className="border-t border-border pt-3">
          <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider mb-1">Engineering Notes</p>
          <p className="text-[11px] text-foreground/80 leading-relaxed">{spec.notes}</p>
        </div>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-border pt-3">
      <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider mb-2">{title}</p>
      <div className="space-y-1.5">{children}</div>
    </div>
  );
}

function Row({
  icon: Icon,
  label,
  value,
  mono,
  highlight,
  alert,
  alertLabel,
}: {
  icon: typeof Factory;
  label: string;
  value: string;
  mono?: boolean;
  highlight?: boolean;
  alert?: boolean;
  alertLabel?: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="h-3 w-3 text-muted-foreground shrink-0" />
      <span className="text-[10px] text-muted-foreground w-28 shrink-0">{label}</span>
      <span
        className={`text-[11px] ${mono ? "font-mono" : ""} ${highlight ? "text-primary font-semibold" : "text-foreground"}`}
      >
        {value}
      </span>
      {alert && alertLabel && (
        <span className="text-[8px] font-mono bg-destructive/20 text-destructive border border-destructive/30 px-1.5 py-0.5 rounded ml-1 animate-pulse">
          {alertLabel}
        </span>
      )}
    </div>
  );
}
