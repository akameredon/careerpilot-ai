import Link from "next/link";

const opportunities = [
  {letter:"G",title:"Global Innovation Fellowship",type:"Fellowship",meta:"Remote eligible · Deadline to verify",score:"92%"},
  {letter:"T",title:"Digital Transformation Consultant",type:"Contract",meta:"Hybrid · Source verification required",score:"87%"},
  {letter:"R",title:"Research & Technology Grant",type:"Grant",meta:"Regional · Eligibility to review",score:"81%"}
];

export default function Dashboard() {
  return <main className="dashboard">
    <aside className="sidebar"><div className="sidebrand"><Link href="/" className="brand"><span className="brandmark">C</span>CareerPilot<span style={{color:"var(--gold)"}}>AI</span></Link></div>
      <div className="side-label">Workspace</div><Link className="side-link active" href="/dashboard">▦ Overview</Link><a className="side-link" href="#">◎ Career profile</a><a className="side-link" href="#">⌕ Opportunity radar</a><a className="side-link" href="#">▤ Applications</a><a className="side-link" href="#">◷ Follow-ups</a><div className="side-label">Personal</div><a className="side-link" href="#">✦ Career coach</a><a className="side-link" href="#">⚙ Settings</a>
    </aside>
    <section className="dash-main">
      <div className="dash-top"><div><div style={{fontSize:11,color:"#8b96aa",marginBottom:7}}>MONDAY, YOUR CAREER WORKSPACE</div><h1>Welcome to CareerPilot AI</h1><p>Your next opportunity starts with a clear view of your progress.</p></div><div className="avatar">M</div></div>
      <div className="notice"><b>Preview workspace:</b> These figures and opportunity records are illustrative sample data. Live discovery, account data and reminders are not connected yet.</div>
      <div className="dash-stats"><div className="stat-card"><small>Matched opportunities</small><strong>24</strong><span>Sample preview</span></div><div className="stat-card"><small>Applications tracked</small><strong>08</strong><span>Sample preview</span></div><div className="stat-card"><small>Follow-ups due</small><strong>03</strong><span>Sample preview</span></div><div className="stat-card"><small>Profile completion</small><strong>72%</strong><span>Illustrative only</span></div></div>
      <div className="dash-grid"><div className="panel"><h2>Opportunities to explore</h2>{opportunities.map(o=><div className="op-row" key={o.title}><div className="op-logo">{o.letter}</div><div className="op-meta"><b>{o.title}</b><small>{o.type} · {o.meta}</small></div><span className="tag">{o.score} fit*</span></div>)}<p style={{fontSize:10,color:"#9aa4b6"}}>*Illustrative match scores, not calculated or verified.</p></div>
        <div className="panel"><h2>Recommended next steps</h2><div className="op-row"><div className="op-logo">1</div><div className="op-meta"><b>Complete your career profile</b><small>Add skills, work history and goals.</small></div></div><div className="op-row"><div className="op-logo">2</div><div className="op-meta"><b>Review your evidence</b><small>Separate verified claims from drafts.</small></div></div><div className="op-row"><div className="op-logo">3</div><div className="op-meta"><b>Connect opportunity sources</b><small>Choose trusted sources for discovery.</small></div></div></div></div>
      <div style={{marginTop:20}}><Link href="/" className="btn btn-outline">← Back to CareerPilot AI</Link></div>
    </section>
  </main>;
}
