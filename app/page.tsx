import Link from "next/link";

const features = [
  ["◎","One trusted career profile","Build a master profile from your experience, skills, education, portfolio and supporting evidence."],
  ["⌕","Global opportunity discovery","Explore jobs, remote roles, contracts, grants, fellowships, tenders and partnerships in one place."],
  ["✦","Evidence-aware matching","Understand why an opportunity fits, what eligibility is missing and what to verify before applying."],
  ["▤","Application studio","Prepare tailored CVs, cover letters, proposals and interview plans without inventing credentials."],
  ["◷","Opportunity CRM","Track deadlines, application stages, contacts, notes, next actions and follow-ups."],
  ["↗","Personal career agent","Get timely discovery, duplicate checks and deadline reminders—with your approval controlling every action."]
];

export default function Home() {
  return <main>
    <header className="shell topbar">
      <Link href="/" className="brand"><span className="brandmark">C</span>CareerPilot<span style={{color:"var(--gold)"}}>AI</span></Link>
      <nav className="navlinks"><a href="#platform">Platform</a><a href="#how">How it works</a><Link href="/dashboard" className="btn btn-outline">Explore preview</Link><Link href="/login" className="btn btn-primary">Get started</Link></nav>
    </header>
    <section className="hero"><div className="shell hero-grid">
      <div><div className="eyebrow"><span className="eyedot"/> CAREER INTELLIGENCE, REIMAGINED</div>
        <h1>One profile.<br/><span>A world of opportunities.</span></h1>
        <p className="hero-copy">Your experience deserves more than another job board. Discover work that fits, prepare applications with confidence, and manage every opportunity from one intelligent career workspace.</p>
        <div className="hero-actions"><Link href="/login" className="btn btn-primary">Build your career profile →</Link><a href="#platform" className="btn btn-outline">Discover the platform</a></div>
        <div className="trustline">Jobs · Contracts · Grants · Fellowships · Tenders · Partnerships</div>
      </div>
      <div className="preview-wrap"><div className="preview">
        <div className="preview-head"><strong>Your opportunity command centre</strong><span className="pill">PRODUCT PREVIEW</span></div>
        <div className="metric-grid"><div className="metric"><small>Matched opportunities</small><b>24</b></div><div className="metric"><small>Applications tracked</small><b>08</b></div><div className="metric"><small>Upcoming deadlines</small><b>03</b></div></div>
        <div style={{fontSize:11,fontWeight:700,color:"#71809b",marginTop:23,marginBottom:5}}>OPPORTUNITIES TO EXPLORE</div>
        <div className="match-card"><div className="match-icon">G</div><div className="match-info"><b>Global Innovation Fellowship</b><small>Fellowship · Remote eligible</small></div><span className="score">92% fit</span></div>
        <div className="match-card"><div className="match-icon">T</div><div className="match-info"><b>Digital Transformation Consultant</b><small>Contract · Hybrid</small></div><span className="score">87% fit</span></div>
        <div className="match-card"><div className="match-icon">R</div><div className="match-info"><b>Research & Technology Grant</b><small>Grant · Applications open*</small></div><span className="score">81% fit</span></div>
        <div style={{fontSize:9,color:"#9aa4b6",marginTop:13}}>*Illustrative sample records, not live opportunities.</div>
      </div></div>
    </div></section>
    <section className="section" id="platform"><div className="shell">
      <div className="section-heading"><h2>Your career. One connected system.</h2><p>From the first profile detail to the final follow-up, CareerPilot brings the work together so you can focus on making progress.</p></div>
      <div className="feature-grid">{features.map(([icon,title,copy])=><article className="feature" key={title}><div className="feature-icon">{icon}</div><h3>{title}</h3><p>{copy}</p></article>)}</div>
    </div></section>
    <section className="section section-soft" id="how"><div className="shell"><div className="section-heading"><h2>Move from searching to progressing.</h2><p>A clear workflow that keeps your profile, opportunities and applications connected.</p></div>
      <div className="feature-grid"><article className="feature"><div className="feature-icon">01</div><h3>Build your master profile</h3><p>Capture your real experience, goals and evidence once. Keep claims transparent and editable.</p></article><article className="feature"><div className="feature-icon">02</div><h3>Find your next opportunity</h3><p>Discover relevant openings across work, funding and business opportunities.</p></article><article className="feature"><div className="feature-icon">03</div><h3>Apply and follow through</h3><p>Prepare tailored materials, track progress and stay ahead of deadlines.</p></article></div>
    </div></section>
    <section className="section"><div className="shell"><div className="cta"><h2>Make your next move a deliberate one.</h2><p>Bring your professional story and your next opportunity into the same workspace.</p><Link href="/login" className="btn" style={{background:"var(--gold)",color:"#17213a"}}>Start with your profile →</Link></div></div></section>
    <footer className="footer"><div className="shell" style={{display:"flex",justifyContent:"space-between",gap:16,flexWrap:"wrap"}}><span>© 2026 CareerPilot AI. Built for a world of opportunity.</span><span>Opportunity intelligence, with you in control.</span></div></footer>
  </main>;
}
