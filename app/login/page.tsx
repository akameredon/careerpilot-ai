import Link from "next/link";

export default function LoginPage() {
  return <main style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:24,background:"var(--paper)"}}>
    <section style={{width:"100%",maxWidth:440,background:"#fff",border:"1px solid var(--line)",borderRadius:20,padding:32,boxShadow:"0 20px 60px #16264b12"}}>
      <Link href="/" className="brand"><span className="brandmark">C</span>CareerPilot<span style={{color:"var(--gold)"}}>AI</span></Link>
      <h1 style={{fontSize:28,color:"var(--navy)",margin:"32px 0 8px"}}>Welcome to your next move.</h1>
      <p style={{color:"var(--muted)",lineHeight:1.7,fontSize:14}}>Account sign-in is being connected to the existing secure Supabase backend. This page is a setup placeholder; it does not collect or store credentials yet.</p>
      <div className="notice" style={{marginTop:22}}>Authentication is not active yet. Do not enter a password on this preview.</div>
      <Link href="/dashboard" className="btn btn-primary" style={{width:"100%"}}>View product preview</Link>
      <p style={{fontSize:12,color:"#8a95a8",textAlign:"center",marginTop:20}}>Already exploring? <Link href="/" style={{color:"var(--blue)",fontWeight:700}}>Return to home</Link></p>
    </section>
  </main>;
}
