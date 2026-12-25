import Link from "next/link";

export default function NotFound() {
  return <main style={{minHeight:"70vh",display:"grid",placeItems:"center",textAlign:"center",padding:24}}><div><div className="brandmark" style={{margin:"0 auto"}}>C</div><h1 style={{color:"var(--navy)"}}>This opportunity moved.</h1><p style={{color:"var(--muted)"}}>The page you requested could not be found.</p><Link href="/" className="btn btn-primary">Back to CareerPilot AI</Link></div></main>;
}
