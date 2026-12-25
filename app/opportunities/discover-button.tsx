"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Result = {
  ok?: boolean;
  error?: string;
  inserted?: number;
  updated?: number;
  totalSaved?: number;
  note?: string;
  sources?: { source: string; fetched: number; saved: number; error?: string }[];
};

export default function DiscoverButton({ hasProfile }: { hasProfile: boolean }) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const router = useRouter();

  async function discover() {
    setBusy(true);
    setResult(null);
    try {
      const response = await fetch("/api/opportunities/discover", { method: "POST" });
      const payload = await response.json() as Result;
      if (!response.ok) throw new Error(payload.error || "Discovery failed.");
      setResult(payload);
      router.refresh();
    } catch (error) {
      setResult({ error: error instanceof Error ? error.message : "Discovery failed." });
    } finally {
      setBusy(false);
    }
  }

  return <div className="radar-action">
    <button type="button" className="btn btn-primary" onClick={discover} disabled={!hasProfile || busy}>
      {busy ? "Searching live sources…" : "↻ Discover opportunities"}
    </button>
    {result?.error && <p className="radar-result-error">{result.error}</p>}
    {result?.ok && <div className="radar-result">
      <b>Discovery complete</b>
      <span>{result.inserted ?? 0} new · {result.updated ?? 0} refreshed · {result.totalSaved ?? 0} saved</span>
      {result.sources?.map(source => <small key={source.source}>{source.source}: {source.error || `${source.fetched} fetched, ${source.saved} saved`}</small>)}
      <small>{result.note}</small>
    </div>}
  </div>;
}
