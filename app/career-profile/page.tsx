import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/login/actions";
import { addCareerEvidence, createCareerProfile, saveCareerProfile, updateCareerEvidence } from "./actions";

type Profile = {
  id: string;
  full_name: string;
  preferred_positioning: string;
  professional_summary: string;
  search_market: string;
  opportunity_priority: string;
  timezone: string;
  daily_search_time: string;
  profile_status: string;
  profile_data: Record<string, unknown>;
  open_questions: unknown;
};

type Evidence = {
  id: string;
  category: string;
  claim: string;
  verification_status: string;
  evidence_needed: string | null;
  notes: string | null;
};

const statusLabels: Record<string, string> = {
  user_reported: "User reported",
  publicly_listed: "Publicly listed",
  document_verified: "Document verified",
  third_party_confirmed: "Third-party confirmed",
  needs_clarification: "Needs clarification",
  conflicting: "Conflicting",
  excluded: "Excluded"
};

function prettyJson(value: unknown) {
  return JSON.stringify(value ?? {}, null, 2);
}

export default async function CareerProfilePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError || !auth.user) redirect("/login");

  const { data: profileData, error: profileError } = await supabase
    .from("career_master_profiles")
    .select("id,full_name,preferred_positioning,professional_summary,search_market,opportunity_priority,timezone,daily_search_time,profile_status,profile_data,open_questions")
    .maybeSingle();

  if (profileError) {
    return <main className="identity-shell"><section className="identity-card"><h1>Career profile is temporarily unavailable</h1><p>We could not securely load your profile. Your existing records have not been changed.</p><Link className="btn btn-outline" href="/dashboard">Return to workspace</Link></section></main>;
  }

  const profile = profileData as Profile | null;
  let evidence: Evidence[] = [];
  if (profile) {
    const result = await supabase.from("career_profile_evidence")
      .select("id,category,claim,verification_status,evidence_needed,notes")
      .eq("profile_id", profile.id)
      .order("created_at", { ascending: true });
    if (result.error) {
      return <main className="identity-shell"><section className="identity-card"><h1>Evidence records could not be loaded</h1><p>Your profile is safe. Refresh the page or return to the workspace.</p><Link className="btn btn-outline" href="/dashboard">Return to workspace</Link></section></main>;
    }
    evidence = (result.data ?? []) as Evidence[];
  }

  const errorMessages: Record<string, string> = {
    name_required: "Please enter your name.",
    profile_create_failed: "The profile could not be created. Please try again.",
    invalid_profile_data: "Profile data must be valid JSON in an object.",
    required_fields: "Name and profile ID are required.",
    invalid_timezone: "Enter a valid timezone, for example Africa/Lagos.",
    invalid_time: "Use 24-hour time, such as 08:00.",
    profile_save_failed: "Your profile could not be saved. Please try again.",
    evidence_required: "Add a category and a claim before saving evidence.",
    evidence_save_failed: "The evidence item could not be saved.",
    invalid_evidence_status: "Choose a valid evidence status.",
    evidence_update_failed: "The evidence item could not be updated."
  };
  const errorKey = typeof params.error === "string" ? params.error : "";
  const completionFields = profile ? [
    Boolean(profile.full_name),
    Boolean(profile.preferred_positioning),
    Boolean(profile.professional_summary),
    Boolean(profile.profile_data?.skills),
    Boolean(profile.profile_data?.experience),
    Boolean(profile.profile_data?.education),
    Boolean(profile.profile_data?.projects),
    Boolean(profile.timezone)
  ] : [];
  const completion = completionFields.length ? Math.round(completionFields.filter(Boolean).length / completionFields.length * 100) : 0;

  return <main className="identity-shell">
    <header className="identity-header">
      <Link href="/dashboard" className="identity-brand"><span className="brandmark">C</span>CareerPilot<span>AI</span></Link>
      <nav><Link href="/dashboard">Workspace</Link><span>Career Identity</span><form action={signOut}><button className="btn btn-outline" type="submit">Sign out</button></form></nav>
    </header>
    <section className="identity-hero">
      <div><div className="identity-kicker">YOUR PROFESSIONAL SOURCE OF TRUTH</div><h1>Career Identity</h1><p>Your experience, skills, goals and evidence—kept in one private profile that will power opportunity matching.</p></div>
      {profile && <div className="identity-progress"><strong>{completion}%</strong><span>Profile completeness</span><div><i style={{ width: completion + "%" }} /></div></div>}
    </section>

    {errorMessages[errorKey] && <div className="identity-alert">{errorMessages[errorKey]}</div>}
    {params.saved && <div className="identity-success">Your career profile has been saved.</div>}
    {params.evidence_added && <div className="identity-success">Evidence item added. It remains unverified until you review it.</div>}
    {params.evidence_updated && <div className="identity-success">Evidence record updated.</div>}

    {!profile ? <section className="identity-card identity-create"><h2>Create your master profile</h2><p>This creates a private record owned by your signed-in account.</p><form action={createCareerProfile} className="identity-form">
      <label>Full name<input name="full_name" required maxLength={180} /></label>
      <label>Professional positioning<input name="preferred_positioning" placeholder="e.g. AI workflow specialist and digital systems builder" maxLength={240} /></label>
      <label>Professional summary<textarea name="professional_summary" rows={4} maxLength={3000} /></label>
      <button className="btn btn-primary" type="submit">Create private profile</button>
    </form></section> : <>
      <section className="identity-card">
        <div className="identity-section-head"><div><h2>Core identity</h2><p>Update the details that define your professional direction.</p></div><span className="identity-status">{profile.profile_status.replaceAll("_", " ")}</span></div>
        <form action={saveCareerProfile} className="identity-form">
          <input type="hidden" name="id" value={profile.id} />
          <div className="identity-form-grid">
            <label>Full name<input name="full_name" defaultValue={profile.full_name} required maxLength={180} /></label>
            <label>Preferred positioning<input name="preferred_positioning" defaultValue={profile.preferred_positioning} maxLength={240} /></label>
            <label>Search market<select name="search_market" defaultValue={profile.search_market}><option value="global">Global</option><option value="africa">Africa</option><option value="nigeria">Nigeria</option></select></label>
            <label>Opportunity priority<select name="opportunity_priority" defaultValue={profile.opportunity_priority}><option value="balanced">Balanced</option><option value="income">Income</option><option value="career">Career growth</option><option value="entrepreneurship">Entrepreneurship</option></select></label>
            <label>Timezone<input name="timezone" defaultValue={profile.timezone} placeholder="Africa/Lagos" required /></label>
            <label>Daily discovery time<input type="time" name="daily_search_time" defaultValue={profile.daily_search_time?.slice(0,5) || "08:00"} required /></label>
          </div>
          <label>Professional summary<textarea name="professional_summary" defaultValue={profile.professional_summary} rows={5} maxLength={3000} /></label>
          <label>Career data (structured JSON)<span className="identity-help">Education, experience, skills, projects, achievements, preferences and open questions. Keep claims factual; this data is not automatically treated as verified.</span><textarea className="identity-json" name="profile_data" defaultValue={prettyJson(profile.profile_data)} rows={18} spellCheck={false} /></label>
          <button className="btn btn-primary" type="submit">Save career identity</button>
        </form>
      </section>

      <section className="identity-card">
        <div className="identity-section-head"><div><h2>Evidence & verification</h2><p>Each claim keeps its own status. User-reported details are not presented as independently verified.</p></div><strong>{evidence.length} records</strong></div>
        <div className="identity-evidence-list">{evidence.map(item => <article className="identity-evidence" key={item.id}>
          <div className="identity-evidence-top"><span>{item.category.replaceAll("_", " ")}</span><span className={"evidence-status status-" + item.verification_status}>{statusLabels[item.verification_status] ?? item.verification_status}</span></div>
          <p>{item.claim}</p>
          <form action={updateCareerEvidence} className="identity-evidence-form">
            <input type="hidden" name="id" value={item.id} />
            <label>Verification status<select name="verification_status" defaultValue={item.verification_status}>{Object.entries(statusLabels).map(([value,label])=><option value={value} key={value}>{label}</option>)}</select></label>
            <label>Evidence to collect<input name="evidence_needed" defaultValue={item.evidence_needed ?? ""} maxLength={500} /></label>
            <label>Review notes<input name="notes" defaultValue={item.notes ?? ""} maxLength={1000} /></label>
            <button className="btn btn-outline" type="submit">Update evidence</button>
          </form>
        </article>)}</div>
        <form action={addCareerEvidence} className="identity-add-evidence">
          <h3>Add a career claim</h3><input type="hidden" name="profile_id" value={profile.id} />
          <div className="identity-form-grid"><label>Category<input name="category" placeholder="e.g. certification, project, skill" required maxLength={80} /></label><label>Claim<input name="claim" placeholder="Describe one factual career claim" required maxLength={1200} /></label><label>Evidence needed<input name="evidence_needed" placeholder="Certificate, link, reference, portfolio..." maxLength={500} /></label><label>Notes<input name="notes" maxLength={1000} /></label></div>
          <p className="identity-help">New claims start as “Needs clarification”. Add supporting proof before marking them verified.</p>
          <button className="btn btn-primary" type="submit">Add evidence item</button>
        </form>
      </section>
    </>}
    <footer className="identity-footer">Private to your signed-in account · CareerPilot does not submit applications or share your profile without your approval.</footer>
  </main>;
}
