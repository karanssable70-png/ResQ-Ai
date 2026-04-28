import { Resource } from "@/types";
import { ReactElement } from "react";
import { Ambulance, Flame, Route, ShieldPlus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

type Props = {
  resources: Resource[];
};

export default function ResourceCards({ resources }: Props) {
  const iconByType: Record<string, ReactElement> = {
    Medical: <Ambulance className="h-4 w-4" />,
    "Fire Brigade": <Flame className="h-4 w-4" />,
    Evacuation: <Route className="h-4 w-4" />,
  };

  return (
    <Card>
      <h3 className="mb-3 text-lg font-semibold">Resource Recommendation Engine</h3>
      {resources.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-600 p-4 text-sm text-slate-400">
          No recommendations yet. Run emergency analysis to generate dispatch options.
        </p>
      ) : (
        <div className="grid gap-3 md:grid-cols-3">
          {resources.map((resource) => (
            <div key={resource.id} className="rounded-xl border border-slate-700 bg-slate-900/60 p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-accent">
                  {iconByType[resource.unit_type] ?? <ShieldPlus className="h-4 w-4" />}
                  <p className="text-sm">{resource.unit_type}</p>
                </div>
                <Badge variant={resource.urgency.toLowerCase() as "critical" | "high" | "medium" | "low"}>{resource.urgency}</Badge>
              </div>
              <p className="mt-2 font-semibold">{resource.title}</p>
              <p className="mt-2 text-sm text-slate-300">{resource.rationale}</p>
              <p className="mt-2 text-xs text-slate-400">ETA: {resource.eta_minutes} min</p>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
