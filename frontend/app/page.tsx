"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { BellRing, Flame, Home, MapPinned, Siren, Waves } from "lucide-react";

import EmergencyForm from "@/components/EmergencyForm";
import IncidentFeed from "@/components/IncidentFeed";
import ResourceCards from "@/components/ResourceCards";
import ShelterMap from "@/components/ShelterMap";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { analyzeEmergency, fetchIncidents, fetchResources, fetchShelters } from "@/lib/api";
import { Analysis, Incident, Resource, Shelter } from "@/types";

const SEVERITY_COLORS: Record<string, string> = {
  Critical: "text-red-400",
  High: "text-orange-300",
  Medium: "text-yellow-300",
  Low: "text-emerald-300"
};

export default function HomePage() {
  type View = "overview" | "analyze" | "map" | "feed";
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"auto" | "heuristic" | "gemini">("auto");
  const [activeView, setActiveView] = useState<View>("overview");
  const [incidentSource, setIncidentSource] = useState<"real" | "hybrid" | "demo">("real");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [resources, setResources] = useState<Resource[]>([]);
  const [shelters, setShelters] = useState<Shelter[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [incidentPoint, setIncidentPoint] = useState({ lat: 19.076, lng: 72.8777 });
  const [chatQuestion, setChatQuestion] = useState("");
  const [alertBanner, setAlertBanner] = useState("Command Center Online • Monitoring region-wide incidents");
  const [timeline, setTimeline] = useState<string[]>([
    "System armed and monitoring live feeds.",
    "Initial risk baseline generated.",
  ]);

  async function refreshIncidents(source = incidentSource) {
    const data = await fetchIncidents(source);
    setIncidents(data);
    if (data[0]) {
      setTimeline((old) => [`Live feed refresh: ${data[0].title}`, ...old].slice(0, 6));
    }
  }

  useEffect(() => {
    refreshIncidents("real").catch(() => setIncidents([]));
    fetchShelters(incidentPoint.lat, incidentPoint.lng, "flood").then(setShelters).catch(() => setShelters([]));
    fetchResources("flood", "Medium").then(setResources).catch(() => setResources([]));
  }, []);

  useEffect(() => {
    refreshIncidents(incidentSource).catch(() => {});
  }, [incidentSource]);

  useEffect(() => {
    const timer = setInterval(() => {
      refreshIncidents().catch(() => {});
    }, 30000);
    return () => clearInterval(timer);
  }, [incidentSource]);

  const riskMeter = useMemo(() => analysis?.priority_score ?? 34, [analysis]);
  const overloadedShelters = useMemo(() => shelters.filter((s) => s.occupancy / s.capacity > 0.82).length, [shelters]);
  const avgEta = useMemo(() => {
    if (shelters.length === 0) {
      return 0;
    }
    const total = shelters.reduce((acc, s) => acc + s.eta_minutes, 0);
    return Math.round(total / shelters.length);
  }, [shelters]);

  async function handleAnalyze(payload: { message: string; latitude: number; longitude: number; mode: "auto" | "heuristic" | "gemini" }) {
    setLoading(true);
    setIncidentPoint({ lat: payload.latitude, lng: payload.longitude });
    try {
      const result = await analyzeEmergency(payload);
      setAnalysis(result.analysis);
      setResources(result.resources);
      setShelters(result.nearby_shelters);
      setAlertBanner(
        `ALERT • ${result.analysis.severity_level.toUpperCase()} ${result.analysis.emergency_category.toUpperCase()} incident • Priority ${result.analysis.priority_score}`
      );
      setTimeline((old) => [
        `AI triage complete via ${result.analysis.model_used}.`,
        `Priority ${result.analysis.priority_score} assigned for ${result.analysis.emergency_category} emergency.`,
        ...old,
      ].slice(0, 6));
    } finally {
      setLoading(false);
    }
  }

  async function runScenario() {
    await handleAnalyze({
      message: "Wildfire approaching residential area with heavy smoke and families trapped in two buildings",
      latitude: 19.088,
      longitude: 72.852,
      mode
    });
  }

  function clearDashboard() {
    setAnalysis(null);
    setResources([]);
    setTimeline(["Dashboard cleared by operator.", "System ready for next incident."]);
    setAlertBanner("Command Center Online • Monitoring region-wide incidents");
  }
  const sections = [
    { id: "home", label: "Home" },
    { id: "analyzer", label: "Emergency Analyzer" },
    { id: "map", label: "Shelter Map" },
    { id: "dashboard", label: "Dashboard" },
    { id: "about", label: "About" },
  ] as const;

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 via-surface to-slate-900 px-4 py-8 md:px-10">
      <section className="mx-auto max-w-7xl space-y-8">
        <header className="sticky top-3 z-50">
          <Card className="px-4 py-3">
            <nav className="flex flex-wrap items-center justify-between gap-3" aria-label="Primary">
              <div className="flex items-center gap-2">
                <Siren className="h-5 w-5 text-accent" />
                <p className="font-semibold">ResQ AI</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {sections.map((item) => (
                  <a key={item.id} href={`#${item.id}`} className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm hover:border-accent hover:text-accent">
                    {item.label}
                  </a>
                ))}
              </div>
            </nav>
          </Card>
        </header>

        <section id="home" className="scroll-mt-24">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <Card className="overflow-hidden bg-gradient-to-br from-slate-900/90 via-slate-800/70 to-teal-950/40">
              <p className="siren-alert mb-3 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm font-medium text-red-300">{alertBanner}</p>
              <p className="text-sm uppercase tracking-wider text-accent">AI-Driven Emergency Intelligence</p>
              <h1 className="mt-2 text-3xl font-bold md:text-6xl">AI-Powered Disaster Response Copilot</h1>
              <p className="mt-3 max-w-3xl text-slate-200">
                A modern command center for emergency triage, response recommendations, and rescue routing.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Button onClick={() => setActiveView("analyze")}>Analyze Emergency</Button>
                <Button variant="outline" onClick={() => setActiveView("map")}>View Live Shelter Map</Button>
                <Button variant="outline" onClick={() => setActiveView("feed")}>See Risk Dashboard</Button>
              </div>
              <div className="mt-6 grid gap-3 md:grid-cols-3">
                <Card className="p-3">
                  <p className="text-sm text-slate-300">Model Mode</p>
                  <p className="mt-1 font-semibold uppercase text-accent">{analysis?.model_used ?? "auto"}</p>
                </Card>
                <Card className="p-3">
                  <p className="text-sm text-slate-300">Priority Score</p>
                  <p className="mt-1 text-xl font-semibold">{analysis?.priority_score ?? "--"}</p>
                </Card>
                <Card className="p-3">
                  <p className="text-sm text-slate-300">Avg Shelter ETA</p>
                  <p className="mt-1 text-xl font-semibold">{avgEta || "--"} min</p>
                </Card>
              </div>
            </Card>
          </motion.div>
        </section>

        <section id="analyzer" className="scroll-mt-24 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-semibold">Emergency Analyzer Dashboard</h2>
            <div className="flex gap-2">
              <Button variant={activeView === "overview" ? "default" : "outline"} onClick={() => setActiveView("overview")}>Overview</Button>
              <Button variant={activeView === "analyze" ? "default" : "outline"} onClick={() => setActiveView("analyze")}>Analyze</Button>
              <Button variant={activeView === "map" ? "default" : "outline"} onClick={() => setActiveView("map")}>Map</Button>
              <Button variant={activeView === "feed" ? "default" : "outline"} onClick={() => setActiveView("feed")}>Feed</Button>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-12">
            <Card className="lg:col-span-3">
              <h3 className="text-lg font-semibold">Quick Actions</h3>
              <div className="mt-3 space-y-2">
                <Button className="w-full" onClick={runScenario}>Run Demo Scenario</Button>
                <Button variant="outline" className="w-full" onClick={() => refreshIncidents().catch(() => {})}>Refresh Feed</Button>
                <Button variant="danger" className="w-full" onClick={clearDashboard}>Reset Dashboard</Button>
              </div>
              <div className="mt-4">
                <label className="text-xs text-slate-400">Incident Feed Source</label>
                <select
                  value={incidentSource}
                  onChange={(e) => setIncidentSource(e.target.value as "real" | "hybrid" | "demo")}
                  className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 p-2 text-sm"
                >
                  <option value="real">Real only</option>
                  <option value="hybrid">Hybrid</option>
                  <option value="demo">Demo only</option>
                </select>
              </div>
              <div className="mt-4 rounded-xl border border-slate-700 bg-slate-900/40 p-3">
                <p className="text-xs text-slate-400">SOS Panic (mock)</p>
                <Button variant="danger" className="mt-2 w-full">Trigger SOS Alert</Button>
              </div>
            </Card>

            <div className="lg:col-span-9">
              <EmergencyForm loading={loading} mode={mode} onModeChange={setMode} onRunScenario={runScenario} onClear={clearDashboard} onAnalyze={handleAnalyze} />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <p className="text-sm text-slate-400">Emergency Category</p>
              <p className="mt-2 flex items-center gap-2 text-2xl font-semibold uppercase">
                <Flame className="h-5 w-5 text-accent" />
                {analysis?.emergency_category ?? "Awaiting input"}
              </p>
            </Card>
            <Card>
              <p className="text-sm text-slate-400">Severity Level</p>
              <p className={`mt-2 text-2xl font-semibold ${SEVERITY_COLORS[analysis?.severity_level ?? "Low"]}`}>
                {analysis?.severity_level ?? "Unknown"}
              </p>
            </Card>
            <Card>
              <p className="text-sm text-slate-400">Priority Score Gauge</p>
              <div className="mt-3">
                <Progress value={analysis?.priority_score ?? 0} />
              </div>
              <p className="mt-2 text-xl font-semibold">{analysis?.priority_score ?? "--"}/100</p>
            </Card>
          </div>

          <Card>
            <h3 className="text-lg font-semibold">Explainable AI: Why this classification?</h3>
            {analysis ? (
              <>
                <p className="mt-2 text-slate-300">{analysis.explainability.summary}</p>
                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-300">
                  {analysis.explainability.reasons.map((reason) => (
                    <li key={reason}>{reason}</li>
                  ))}
                </ul>
                <div className="mt-3 flex flex-wrap gap-2">
                  {analysis.explainability.matched_keywords.map((word) => (
                    <Badge key={word}>{word}</Badge>
                  ))}
                </div>
              </>
            ) : (
              <p className="mt-2 rounded-xl border border-dashed border-slate-600 p-4 text-sm text-slate-400">
                Empty state: run an analysis to view explainability.
              </p>
            )}
          </Card>
        </section>

        <section id="map" className="scroll-mt-24 space-y-4">
          <h2 className="text-2xl font-semibold">Interactive Shelter Map</h2>
          {(activeView === "overview" || activeView === "map") && (
            <div className="grid gap-4 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <ShelterMap shelters={shelters} incident={incidentPoint} />
              </div>
              <Card>
                <h3 className="text-lg font-semibold">Nearby Shelter Search</h3>
                <p className="mt-2 text-sm text-slate-400">Filter shelters quickly for capacity and distance.</p>
                <div className="mt-3 space-y-2">
                  {shelters.slice(0, 4).map((shelter) => (
                    <div key={shelter.id} className="rounded-xl border border-slate-700 bg-slate-900/50 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-medium">{shelter.name}</p>
                        <Badge>{shelter.distance_km} km</Badge>
                      </div>
                      <p className="mt-1 text-xs text-slate-400">Capacity {shelter.occupancy}/{shelter.capacity}</p>
                      <div className="mt-2 flex gap-2">
                        <Button variant="outline" className="w-full">
                          <MapPinned className="mr-2 h-4 w-4" /> Route
                        </Button>
                        <Button variant="ghost" className="w-full">Details</Button>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}
        </section>

        <section id="dashboard" className="scroll-mt-24 space-y-4">
          <h2 className="text-2xl font-semibold">Disaster Risk Dashboard</h2>
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <h3 className="text-lg font-semibold">Risk Trend Snapshot</h3>
              <p className="mt-2 text-sm text-slate-400">Mock analytics cards for hackathon storytelling.</p>
              <div className="mt-4 grid gap-3 md:grid-cols-3">
                <Card className="p-3">
                  <div className="flex items-center gap-2">
                    <BellRing className="h-4 w-4 text-red-300" />
                    <p className="text-sm text-slate-300">Live Alerts</p>
                  </div>
                  <p className="mt-2 text-xl font-semibold">{incidents.length}</p>
                </Card>
                <Card className="p-3">
                  <div className="flex items-center gap-2">
                    <Waves className="h-4 w-4 text-cyan-300" />
                    <p className="text-sm text-slate-300">Overloaded Shelters</p>
                  </div>
                  <p className="mt-2 text-xl font-semibold">{overloadedShelters}</p>
                </Card>
                <Card className="p-3">
                  <div className="flex items-center gap-2">
                    <Home className="h-4 w-4 text-emerald-300" />
                    <p className="text-sm text-slate-300">Avg Dispatch ETA</p>
                  </div>
                  <p className="mt-2 text-xl font-semibold">{avgEta || "--"} min</p>
                </Card>
              </div>
              <div className="mt-4 rounded-xl border border-slate-700 bg-slate-900/40 p-3">
                <p className="mb-2 text-sm text-slate-300">Incident Heatmap (mock visualization)</p>
                <div className="grid grid-cols-8 gap-1">
                  {Array.from({ length: 32 }).map((_, index) => (
                    <div key={index} className={`h-4 rounded ${index % 5 === 0 ? "bg-red-500/70" : index % 3 === 0 ? "bg-yellow-500/60" : "bg-emerald-500/50"}`} />
                  ))}
                </div>
              </div>
            </Card>
            <IncidentFeed incidents={incidents} />
          </div>

          <ResourceCards resources={resources} />

          <Card>
            <h3 className="text-lg font-semibold">Live Alert Timeline</h3>
            <div className="mt-3 space-y-2">
              {timeline.map((entry, idx) => (
                <div key={`${entry}-${idx}`} className="rounded-lg border border-slate-700 bg-slate-900/60 p-2 text-sm text-slate-200">
                  {entry}
                </div>
              ))}
            </div>
          </Card>
        </section>

        <section id="about" className="scroll-mt-24">
          <Card>
            <h2 className="text-2xl font-semibold">About ResQ AI</h2>
            <p className="mt-3 max-w-4xl text-slate-300">
              ResQ AI is designed for first-response command centers. It combines AI triage, real-world incident feeds, rescue resource matching, and shelter routing into one accessible interface for high-pressure emergency decisions.
            </p>
          </Card>
        </section>
      </section>
    </main>
  );
}
