import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/login/actions";

export default async function Dashboard() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) redirect("/login");
  const ownerId = data.claims.sub;
  const email = typeof data.claims.email === "string" ? data.claims.email : "CareerPilot member";

  const [{ data: profile }, { count: opportunityCount }, { count: applicationCount }, { count: taskCount }, { data: latest }, { data: lastRun }] = await Promise.all([
    supabase.from("career_master_profiles").select("full_name,preferred_positioning,profile_data,timezone,daily_search_time,daily_search_enabled").maybeSingle(),
    supabase.from("opportunity_records").select("id", { count: "exact", head: true }).eq("owner_id", ownerId).not("source_name","is",null),
    supabase.from("opportunity_applications").select("id", { count: "exact", head: true }).eq("owner_id", ownerId),
    supabase.from("opportunity_tasks").select("id", { count: "exact", head: true }).eq("owner_id", ownerId).neq("status","completed"),
    supabase.from("opportunity_records").select("id,title,organisation_name,opportunity_type,score,score_reasoning,canonical_url,source_name").eq("owner_id", ownerId).not("source_name","is",null).order("score",{ascending:false,nullsFirst:false}).limit(3),
    supabase.from("career_discovery_runs").select("local_run_date,timezone,scheduled_for,status,inserted_count,updated_count,sources,finished_at,error").eq("owner_id",ownerId).order("started_at",{ascending:false}).limit(1).maybeSingle()
  ]);
  const profileCompletion = profile ? Math.round([
    Boolean(profile.full_name), Boolean(profile.preferred_positioning),
    Boolean(profile.profile_data?.skills), Boolean(profile.profile_data?.experience),
    Boolean(profile.profile_data?.education), Boolean(profile.profile_data?.projects)
  ].filter(Boolean).length / 6 * 100) : 0;

  return <main className="dashboard">
    <aside className="sidebar"><div className="sidebrand"><Link href="/" className="brand"><span className="brandmark">C</span>CareerPilot<span style={{color:"var(--gold)"}}>AI</span></Link></div>
      <div className="side-label">Workspace</div><Link className="side-link active" href="/dashboard">▦ Overview</Link><Link className="side-link" href="/career-profile">◎ Career Identity</Link><Link className="side-link" href="/opportunities">⌕ Opportunity Radar</Link><span className="side-link">▤ Applications</span><span className="side-link">◷ Follow-ups</span><div className="side-label">Personal</div><span className="side-link">✦ Career coach</span><span className="side-link">⚙ Settings</span>
    </aside>
    <section className="dash-main">
      <div className="dash-top"><div><div style={{fontSize:11,color:"#8b96aa",marginBottom:7}}>YOUR PRIVATE CAREER WORKSPACE</div><h1>Welcome to CareerPilot AI</h1><p>Signed in as {email}</p></div><div style={{display:"flex",alignItems:"center",gap:12}}><div className="avatar">{email.charAt(0).toUpperCase()}</div><form action={signOut}><button type="submit" className="btn btn-outline">Sign out</button></form></div></div>
      <div className="notice"><b>Live workspace:</b> Counts below are loaded from your private account records. No sample opportunities or fabricated match scores are displayed.</div>
      <div className="notice"><b>Daily discovery:</b> {profile?.daily_search_enabled ? `Active · ${profile.daily_search_time?.slice(0,5) ?? "08:00"} ${profile.timezone ?? "Africa/Lagos"}` : "Paused"} · {lastRun ? `Last run: ${lastRun.status} on ${lastRun.local_run_date} · ${lastRun.inserted_count} new, ${lastRun.updated_count} refreshed.` : "No completed run yet."} {lastRun?.error ? `Source note: ${lastRun.error}` : ""}</div>
      <div className="dash-stats"><div className="stat-card"><small>Discovered opportunities</small><strong>{opportunityCount ?? 0}</strong><span>Saved from connected sources</span></div><div className="stat-card"><small>Applications tracked</small><strong>{applicationCount ?? 0}</strong><span>Your application records</span></div><div className="stat-card"><small>Open tasks</small><strong>{taskCount ?? 0}</strong><span>Pending next actions</span></div><div className="stat-card"><small>Profile completion</small><strong>{profile ? profileCompletion + "%" : "—"}</strong><span>{profile ? "Based on saved profile sections" : "Create your profile"}</span></div></div>
      <div className="dash-grid"><div className="panel"><h2>Recent discovered opportunities</h2>{(latest ?? []).length ? latest!.map(item=><div className="op-row" key={item.id}><div className="op-logo">{item.title.charAt(0)}</div><div className="op-meta"><b>{item.title}</b><small>{item.organisation_name || "Organisation not listed"} · {item.source_name}</small></div><span className="tag">{item.score === null ? "Not scored" : item.score + "% relevance"}</span></div>) : <div className="radar-empty compact"><h3>No live listings yet</h3><p>Run discovery to collect current roles from public sources.</p></div>}<Link href="/opportunities" className="btn btn-primary">Open Opportunity Radar →</Link></div>
        <div className="panel"><h2>Recommended next steps</h2><Link href="/career-profile" className="op-row"><div className="op-logo">1</div><div className="op-meta"><b>Review Career Identity</b><small>Keep skills, experience and evidence current.</small></div></Link><Link href="/opportunities" className="op-row"><div className="op-logo">2</div><div className="op-meta"><b>Discover live opportunities</b><small>Search connected public job feeds.</small></div></Link><div className="op-row"><div className="op-logo">3</div><div className="op-meta"><b>Review eligibility</b><small>Confirm requirements on each original listing.</small></div></div></div></div>
      <div style={{marginTop:20}}><Link href="/" className="btn btn-outline">← Back to CareerPilot AI</Link></div>
    </section>
  </main>;
}
