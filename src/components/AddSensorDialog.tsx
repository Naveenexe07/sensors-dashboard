import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSensors } from "@/context/SensorContext";
import { Plus } from "lucide-react";
import { toast } from "sonner";

const SENSOR_TYPES = [
  { prefix: "PT", label: "Pressure Transmitter", unit: "PSI" },
  { prefix: "FT", label: "Flow Rate Sensor", unit: "GPM" },
  { prefix: "TT", label: "Temperature Probe", unit: "°C" },
  { prefix: "VB", label: "Vibration Sensor", unit: "mm/s" },
  { prefix: "LT", label: "Level Transmitter", unit: "%" },
  { prefix: "CT", label: "Current Transformer", unit: "A" },
  { prefix: "PH", label: "pH Sensor", unit: "pH" },
  { prefix: "DO", label: "Dissolved Oxygen", unit: "mg/L" },
];

const ZONES = ["Zone A", "Zone B", "Zone C", "Zone D", "Zone E"];

export function AddSensorDialog() {
  const { sensors, addSensor } = useSensors();
  const [open, setOpen] = useState(false);
  const [sensorType, setSensorType] = useState("");
  const [zone, setZone] = useState("");
  const [customName, setCustomName] = useState("");
  const [nominalMin, setNominalMin] = useState("");
  const [nominalMax, setNominalMax] = useState("");

  const selectedType = SENSOR_TYPES.find((t) => t.prefix === sensorType);

  const generateId = () => {
    if (!sensorType) return "";
    const existing = sensors.filter((s) => s.id.startsWith(sensorType));
    const nextNum = existing.length > 0
      ? Math.max(...existing.map((s) => parseInt(s.id.split("-")[1] || "0"))) + 1
      : sensors.length + 1;
    return `${sensorType}-${String(nextNum).padStart(3, "0")}`;
  };

  const handleSubmit = () => {
    const min = parseFloat(nominalMin);
    const max = parseFloat(nominalMax);

    if (!sensorType || !zone || isNaN(min) || isNaN(max) || min >= max) {
      toast.error("Please fill all fields with valid values");
      return;
    }

    const id = generateId();
    addSensor({
      id,
      name: customName || `${selectedType?.label} ${id.split("-")[1]}`,
      unit: selectedType?.unit || "",
      zone,
      nominalMin: min,
      nominalMax: max,
    });

    toast.success(`Sensor ${id} added to ${zone}`);
    setOpen(false);
    setSensorType("");
    setZone("");
    setCustomName("");
    setNominalMin("");
    setNominalMax("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-1.5 text-xs font-mono">
          <Plus className="h-3.5 w-3.5" /> Add Sensor
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-card border-border max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-sm tracking-wider uppercase">Register New Sensor</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">Sensor Type</Label>
              <Select value={sensorType} onValueChange={setSensorType}>
                <SelectTrigger className="bg-secondary border-border text-sm font-mono">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  {SENSOR_TYPES.map((t) => (
                    <SelectItem key={t.prefix} value={t.prefix} className="font-mono text-sm">
                      {t.prefix} — {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">Zone</Label>
              <Select value={zone} onValueChange={setZone}>
                <SelectTrigger className="bg-secondary border-border text-sm font-mono">
                  <SelectValue placeholder="Select zone" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  {ZONES.map((z) => (
                    <SelectItem key={z} value={z} className="font-mono text-sm">{z}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {sensorType && (
            <div className="rounded border border-border bg-secondary/50 p-2 flex items-center gap-3">
              <span className="text-[10px] font-mono text-muted-foreground">ID:</span>
              <span className="text-sm font-mono font-bold text-primary">{generateId()}</span>
              <span className="text-[10px] font-mono text-muted-foreground ml-auto">Unit: {selectedType?.unit}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <Label className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">Custom Name (optional)</Label>
            <Input
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder={selectedType?.label || "Sensor name"}
              className="bg-secondary border-border text-sm font-mono"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
                Nominal Min {selectedType ? `(${selectedType.unit})` : ""}
              </Label>
              <Input
                type="number"
                value={nominalMin}
                onChange={(e) => setNominalMin(e.target.value)}
                placeholder="0"
                className="bg-secondary border-border text-sm font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
                Nominal Max {selectedType ? `(${selectedType.unit})` : ""}
              </Label>
              <Input
                type="number"
                value={nominalMax}
                onChange={(e) => setNominalMax(e.target.value)}
                placeholder="100"
                className="bg-secondary border-border text-sm font-mono"
              />
            </div>
          </div>

          <Button onClick={handleSubmit} className="w-full font-mono text-xs tracking-wider">
            Deploy Sensor
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
