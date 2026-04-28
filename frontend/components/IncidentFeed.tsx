import { Incident } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

type Props = {
  incidents: Incident[];
};

export default function IncidentFeed({ incidents }: Props) {
  const isRealData = incidents.some((incident) => incident.source && incident.source !== "Demo fallback");

  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-lg font-semibold">Live Incident Feed</h3>
        <span className="pill">{isRealData ? "Real-world feeds" : "Demo fallback"}</span>
      </div>
      <div className="max-h-[420px] space-y-3 overflow-auto pr-1">
        {incidents.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-600 p-4 text-sm text-slate-400">No incidents available right now.</div>
        ) : (
          incidents.map((incident) => (
            <div key={incident.id} className="rounded-xl border border-slate-700/60 bg-slate-900/50 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="font-medium">{incident.title}</p>
                <Badge variant={incident.severity.toLowerCase() as "critical" | "high" | "medium" | "low"}>{incident.severity}</Badge>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                {incident.category.toUpperCase()} • {new Date(incident.timestamp).toLocaleTimeString()} • {incident.source || "Unknown source"}
              </p>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}
