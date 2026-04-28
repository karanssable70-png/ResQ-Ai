"use client";

import { FormEvent, useRef, useState } from "react";
import { Mic, MicOff, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type Props = {
  loading: boolean;
  mode: "auto" | "heuristic" | "gemini";
  onModeChange: (mode: "auto" | "heuristic" | "gemini") => void;
  onRunScenario: () => Promise<void>;
  onClear: () => void;
  onAnalyze: (payload: { message: string; latitude: number; longitude: number; mode: "auto" | "heuristic" | "gemini" }) => Promise<void>;
};

const DEMO_MESSAGES = [
  "Family trapped on rooftop after flood near river bridge",
  "Wildfire approaching residential area with heavy smoke",
  "Building collapsed after earthquake and people injured",
  "Two elderly people unconscious after storm impact"
];

export default function EmergencyForm({ loading, mode, onModeChange, onRunScenario, onClear, onAnalyze }: Props) {
  const [message, setMessage] = useState(DEMO_MESSAGES[0]);
  const [latitude, setLatitude] = useState(19.076);
  const [longitude, setLongitude] = useState(72.8777);
  const [listening, setListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(true);
  const [voiceError, setVoiceError] = useState("");
  const recognitionRef = useRef<any>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    await onAnalyze({ message, latitude, longitude, mode });
  }

  function startVoiceInput() {
    setVoiceError("");
    const SpeechRecognitionCtor =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionCtor) {
      setVoiceSupported(false);
      return;
    }

    if (!recognitionRef.current) {
      recognitionRef.current = new SpeechRecognitionCtor();
      recognitionRef.current.lang = "en-US";
      recognitionRef.current.interimResults = true;
      recognitionRef.current.continuous = false;
      recognitionRef.current.maxAlternatives = 1;

      recognitionRef.current.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0]?.transcript || "")
          .join(" ")
          .trim();
        if (transcript) {
          setMessage((prev) => `${prev} ${transcript}`.trim());
        }
      };
      recognitionRef.current.onerror = (event: any) => {
        const reason = event?.error || "unknown";
        if (reason === "not-allowed") {
          setVoiceError("Microphone permission blocked. Allow mic access in browser settings.");
        } else if (reason === "network") {
          setVoiceError("Voice service network issue. Try Chrome, check internet, or type manually.");
        } else if (reason === "no-speech") {
          setVoiceError("No speech detected. Try again closer to microphone.");
        } else {
          setVoiceError(`Voice input error: ${reason}`);
        }
        setListening(false);
      };
      recognitionRef.current.onend = () => {
        setListening(false);
      };
    }

    setListening(true);
    recognitionRef.current.start();
  }

  return (
    <Card>
      <form onSubmit={submit}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-xl font-semibold">Emergency Analyzer Dashboard</h3>
          <span className="pill">AI command center</span>
        </div>
        <div className="mb-3 grid gap-2 md:grid-cols-2">
          <div>
            <label className="text-sm text-slate-300">AI mode</label>
            <select
              value={mode}
              onChange={(e) => onModeChange(e.target.value as "auto" | "heuristic" | "gemini")}
              className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 p-2"
            >
              <option value="auto">Auto (Gemini if available)</option>
              <option value="heuristic">Heuristic (offline)</option>
              <option value="gemini">Gemini only (fallback if unavailable)</option>
            </select>
          </div>
          <div className="flex items-end gap-2">
            <Button type="button" variant="outline" className="w-full" onClick={onRunScenario}>
              <Sparkles className="mr-2 h-4 w-4" /> Demo Scenario
            </Button>
          </div>
        </div>

        <label className="text-sm text-slate-300">Distress message</label>
        <textarea
          className="mt-1 h-32 w-full rounded-xl border border-slate-600 bg-slate-900 p-3 text-base outline-none focus:border-accent"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Describe the emergency in detail..."
        />
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" onClick={startVoiceInput} disabled={listening}>
            {listening ? <MicOff className="mr-2 h-4 w-4" /> : <Mic className="mr-2 h-4 w-4" />}
            {listening ? "Listening..." : "Voice Input"}
          </Button>
          {!voiceSupported && <span className="text-xs text-red-300">Voice input not supported in this browser.</span>}
          {voiceError && (
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-red-300">
              {voiceError}
            </motion.span>
          )}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm text-slate-300">Latitude</label>
            <input
              className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 p-2"
              value={latitude}
              onChange={(e) => setLatitude(Number(e.target.value))}
              type="number"
              step="0.0001"
            />
          </div>
          <div>
            <label className="text-sm text-slate-300">Longitude</label>
            <input
              className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 p-2"
              value={longitude}
              onChange={(e) => setLongitude(Number(e.target.value))}
              type="number"
              step="0.0001"
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {DEMO_MESSAGES.map((demo) => (
            <Button key={demo} type="button" variant="ghost" className="rounded-full text-xs" onClick={() => setMessage(demo)}>
              Demo Prompt
            </Button>
          ))}
          <Button
            type="button"
            variant="danger"
            className="rounded-full text-xs"
            onClick={() => {
              setMessage("");
              onClear();
            }}
          >
            Clear
          </Button>
        </div>

        <Button disabled={loading} className="mt-4 w-full py-3 text-base" type="submit">
          {loading ? "Analyzing..." : "Analyze Emergency"}
        </Button>
      </form>
    </Card>
  );
}
