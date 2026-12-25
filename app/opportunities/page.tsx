import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import DiscoverButton from "./discover-button";

type Opportunity = {
  id: string;
  title: string;
  summary: string | null;
  opportunity_type: string;
  organisation_name: string | null;
  location: string | null;
  remote_allowed: boolean | null;
  source_name: string | null;
  source_url: string | null;
  canonical_url: string | null;
  deadline_at: string | null;
  score: number | null;
  score_reasoning: string | null;
  last_verified_at: string | null;
  tags: string[];
};

export default async function OpportunitiesPage() {
  const supabase = await createClient();
  const { data: auth, error } = await supabase.auth.getUser();
  if (error || !auth.user) redirect("/login");

  const { data: profile } = await supabase.from("career_master_profiles")
    .select("id,full_name,preferred_positioning,profile_status").maybeSingle();
  const { data: evidence } = profile ? await supabase.from("career_profile_evidence")
    .select("verification_status").eq("profile_id", profile.id) : { data: [] as { verification_status: string }[] };
  const supported = (evidence ?? []).filter(item => ["document_verified","third_party_confirmed","publicly_listed"].includes(item.verification_status)).length;
  const { data } = await supabase.from("opportunity_records")
    .select("id,title,summary,opportunity_type,organisation_name,location,remote_allowed,source_name,source_url,canonical_url,deadline_at,score,score_reasoning,last_verified_at,tags")
    .eq("owner_id", auth.user.id).not("source_name","is",null)
    .order("score", { ascending: false, nullsFirst: false }).order("discovered_at", { ascending: false }).limit(100);
  const opportunities = (data ?? []) as Opportunity[];

  return <main className="radar-shell">
    <header className="radar-header">
      <Link href="/dashboard" className="identity-brand"><span className="brandmark">C</span>CareerPilot<span>AI</span></Link>
      <nav><Link href="/dashboard">Workspace</Link><Link href="/career-profile">Career Identity</Link><span>Opportunity Radar</span></nav>
    </header>
    <section className="radar-hero">
      <div><div className="identity-kicker">LIVE SOURCES · EVIDENCE-AWARE MATCHING</div><h1>Opportunity Radar</h1><p>Discover active roles from public job feeds. Every listing links to its source; every match explains the evidence behind it.</p></div>
      <DiscoverButton hasProfile={Boolean(profile)} />
    </section>
    {!profile && <div className="radar-alert">Create your Career Identity before running discovery. <Link href="/career-profile">Build your profile →</Link></div>}
    {profile && <div className="radar-context"><div><b>Matching against:</b> {profile.preferred_positioning || profile.full_name}</div><div><b>Evidence-backed claims:</b> {supported}</div><div><b>Saved opportunities:</b> {opportunities.length}</div></div>}
    <div className="radar-source-note"><b>Current coverage:</b> Remote OK, Arbeitnow and Remotive public job feeds. Grants, fellowships, tenders and partnership sources are not connected yet. Source listings can expire; always confirm details on the original page.</div>
    <div className="radar-list-head"><h2>Discovered opportunities</h2><span>{opportunities.length} saved · newest source checks first</span></div>
    {opportunities.length === 0 ? <section className="radar-empty"><div className="radar-empty-icon">⌕</div><h3>No discovered opportunities yet</h3><p>Run discovery to fetch current public listings and compare them with your evidence-backed Career Identity.</p></section> :
      <section className="radar-grid">{opportunities.map(item => <article className="radar-card" key={item.id}>
        <div className="radar-card-top"><span className="radar-type">{item.opportunity_type}</span><span className={item.score === null ? "radar-unscored" : "radar-score"}>{item.score === null ? "Not scored" : item.score + "% relevance"}</span></div>
        <h3>{item.title}</h3><div className="radar-company">{item.organisation_name || "Organisation not listed"} · {item.remote_allowed ? "Remote" : item.location || "Location not specified"}</div>
        <p>{(item.summary || "The source did not provide a description. Open the original listing to review the details.").slice(0,260)}{(item.summary?.length ?? 0)>260 ? "…" : ""}</p>
        <div className="radar-reason">{item.score_reasoning || "No evidence-based match assessment available."}</div>
        <div className="radar-meta"><span>Source: {item.source_name}</span><span>{item.last_verified_at ? "Checked " + new Date(item.last_verified_at).toLocaleDateString("en", {day:"numeric",month:"short",year:"numeric"}) : "Not checked"}</span></div>
        <a className="btn btn-primary" href={item.canonical_url || item.source_url || "#"} target="_blank" rel="noopener noreferrer">View original listing ↗</a>
      </article>)}</section>}
    <footer className="identity-footer">Matches are relevance signals, not eligibility decisions or guarantees. Applications are never submitted automatically.</footer>
  </main>;
}
