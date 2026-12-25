import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/login/actions";

const opportunities = [
  {letter:"G",title:"Global Innovation Fellowship",type:"Fellowship",meta:"Remote eligible · Deadline to verify",score:"92%"},
  {letter:"T",title:"Digital Transformation Consultant",type:"Contract",meta:"Hybrid · Source verification required",score:"87%"},
  {letter:"R",title:"Research & Technology Grant",type:"Grant",meta:"Regional · Eligibility to review",score:"81%"}
];

export default async function Dashboard() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) redirect("/login");
  const email = typeof data.claims.email === "string" ? data.claims.email : "CareerPilot member";
  const { data: careerProfile } = await supabase.from("career_master_profiles")
    .select("full_name,preferred_positioning,professional_summary,profile_data,timezone")
    .maybeSingle();
  const profileFields = careerProfile ? [
    Boolean(careerProfile.full_name),
    Boolean(careerProfile.preferred_positioning),
    Boolean(careerProfile.professional_summary),
    Boolean(careerProfile.profile_data?.skills),
    Boolean(careerProfile.profile_data?.experience),
    Boolean(careerProfile.profile_data?.education),
    Boolean(careerProfile.profile_data?.projects),
    Boolean(careerProfile.timezone)
  ] : [];
  const profileCompletion = profileFields.length
    ? Math.round(profileFields.filter(Boolean).length / profileFields.length * 100)
    : 0;

  return <main className="dashboard">
    <aside className="sidebar"><div className="sidebrand"><Link href="/" className="brand"><span className="brandmark">C</span>CareerPilot<span style={{color:"var(--gold)"}}>AI</span></Link></div>
      <div className="side-label">Workspace</div><Link className="side-link active" href="/dashboard">▦ Overview</Link><Link className="side-link" href="/career-profile">◎ Career profile</Link><span className="side-link">⌕ Opportunity radar</span><span className="side-link">▤ Applications</span><span className="side-link">◷ Follow-ups</span><div className="side-label">Personal</div><span className="side-link">✦ Career coach</span><span className="side-link">⚙ Settings</span>
    </aside>
    <section className="dash-main">
      <div className="dash-top"><div><div style={{fontSize:11,color:"#8b96aa",marginBottom:7}}>YOUR PRIVATE CAREER WORKSPACE</div><h1>Welcome to CareerPilot AI</h1><p>Signed in as {email}</p></div><div style={{display:"flex",alignItems:"center",gap:12}}><div className="avatar">{email.charAt(0).toUpperCase()}</div><form action={signOut}><button type="submit" className="btn btn-outline">Sign out</button></form></div></div>
      <div className="notice"><b>Opportunity preview:</b> Opportunity counts, application totals and sample listings below are illustrative. Your Career Identity profile and evidence records are connected to your private account.</div>
      <div className="dash-stats"><div className="stat-card"><small>Matched opportunities</small><strong>24</strong><span>Sample preview</span></div><div className="stat-card"><small>Applications tracked</small><strong>08</strong><span>Sample preview</span></div><div className="stat-card"><small>Follow-ups due</small><strong>03</strong><span>Sample preview</span></div><div className="stat-card"><small>Profile completion</small><strong>{careerProfile ? profileCompletion + "%" : "—"}</strong><span>{careerProfile ? "Based on saved profile sections" : "Create your profile"}</span></div></div>
      <div className="dash-grid"><div className="panel"><h2>Opportunities to explore</h2>{opportunities.map(o=><div className="op-row" key={o.title}><div className="op-logo">{o.letter}</div><div className="op-meta"><b>{o.title}</b><small>{o.type} · {o.meta}</small></div><span className="tag">{o.score} fit*</span></div>)}<p style={{fontSize:10,color:"#9aa4b6"}}>*Illustrative match scores, not calculated or verified.</p></div>
        <div className="panel"><h2>Recommended next steps</h2><Link href="/career-profile" className="op-row"><div className="op-logo">1</div><div className="op-meta"><b>Review your Career Identity</b><small>Update skills, work history, goals and evidence.</small></div></Link><div className="op-row"><div className="op-logo">2</div><div className="op-meta"><b>Review your evidence</b><small>Separate verified claims from drafts.</small></div></div><div className="op-row"><div className="op-logo">3</div><div className="op-meta"><b>Connect opportunity sources</b><small>Choose trusted sources for discovery.</small></div></div></div></div>
      <div style={{marginTop:20}}><Link href="/" className="btn btn-outline">← Back to CareerPilot AI</Link></div>
    </section>
  </main>;
}
