import Link from "next/link";
import { signIn, signUp } from "./actions";

type Props = { searchParams: Promise<{ error?: string; message?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const params = await searchParams;
  return <main style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:24,background:"var(--paper)"}}>
    <section style={{width:"100%",maxWidth:480,background:"#fff",border:"1px solid var(--line)",borderRadius:20,padding:32,boxShadow:"0 20px 60px #16264b12"}}>
      <Link href="/" className="brand"><span className="brandmark">C</span>CareerPilot<span style={{color:"var(--gold)"}}>AI</span></Link>
      <h1 style={{fontSize:28,color:"var(--navy)",margin:"32px 0 8px"}}>Welcome to your next move.</h1>
      <p style={{color:"var(--muted)",lineHeight:1.7,fontSize:14}}>Sign in to your private CareerPilot workspace, or create an account to get started.</p>
      {params.error ? <div role="alert" className="notice" style={{marginTop:18,borderColor:"#e7b6b6",color:"#8b3030"}}>{params.error}</div> : null}
      {params.message === "check-email" ? <div role="status" className="notice" style={{marginTop:18}}>Account created. Check your email and follow the confirmation link to activate your workspace.</div> : null}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginTop:24}}>
        <form action={signIn} style={{display:"grid",gap:12}}>
          <h2 style={{gridColumn:"1 / -1",fontSize:17,color:"var(--navy)",margin:0}}>Sign in</h2>
          <label style={{fontSize:12,fontWeight:700,color:"var(--muted)"}}>Email<input required name="email" type="email" autoComplete="email" placeholder="you@example.com" style={fieldStyle}/></label>
          <label style={{fontSize:12,fontWeight:700,color:"var(--muted)"}}>Password<input required name="password" type="password" autoComplete="current-password" placeholder="Your password" style={fieldStyle}/></label>
          <button className="btn btn-primary" type="submit" style={{width:"100%",border:0,cursor:"pointer"}}>Sign in</button>
        </form>
        <form action={signUp} style={{display:"grid",gap:12}}>
          <h2 style={{gridColumn:"1 / -1",fontSize:17,color:"var(--navy)",margin:0}}>Create account</h2>
          <label style={{fontSize:12,fontWeight:700,color:"var(--muted)"}}>Email<input required name="email" type="email" autoComplete="email" placeholder="you@example.com" style={fieldStyle}/></label>
          <label style={{fontSize:12,fontWeight:700,color:"var(--muted)"}}>Password<input required name="password" type="password" minLength={8} autoComplete="new-password" placeholder="At least 8 characters" style={fieldStyle}/></label>
          <button className="btn btn-outline" type="submit" style={{width:"100%",cursor:"pointer"}}>Create account</button>
        </form>
      </div>
      <p style={{fontSize:12,color:"#8a95a8",lineHeight:1.6,marginTop:22}}>Email confirmation may be required. Use an email address you control. Your account is separate from any other CareerPilot user&apos;s workspace.</p>
      <p style={{fontSize:12,color:"#8a95a8",textAlign:"center",marginTop:18}}><Link href="/" style={{color:"var(--blue)",fontWeight:700}}>Return to home</Link></p>
    </section>
  </main>;
}

const fieldStyle: React.CSSProperties = {display:"block",width:"100%",boxSizing:"border-box",marginTop:7,padding:"12px 10px",border:"1px solid var(--line)",borderRadius:9,font:"inherit",fontSize:14,color:"var(--navy)",background:"#fff"};
