import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const maxDuration = 60;

type FeedJob = {
  id?: number | string;
  slug?: string;
  title?: string;
  position?: string;
  company_name?: string;
  company?: string;
  description?: string;
  tags?: string[] | string;
  job_types?: string[];\n  job_type?: string;
  location?: string;
  candidate_required_location?: string;
  remote?: boolean;
  url?: string;
  job_url?: string;
  publication_date?: string;
  created_at?: number;
  salary?: string;
  category?: string;
};

type Evidence = {
  category: string;
  claim: string;
  verification_status: string;
};

type Profile = {
  id: string;
  full_name: string;
  preferred_positioning: string;
  professional_summary: string;
  search_market: string;
  opportunity_priority: string;
  profile_data: Record<string, unknown>;
};

const SOURCES = [
  { name: "Remote OK", url: "https://remoteok.com/api" },
  { name: "Arbeitnow", url: "https://www.arbeitnow.com/api/job-board-api" },
  { name: "Remotive", url: "https://remotive.com/api/remote-jobs?limit=100" }
] as const;

function cleanHtml(value: string) {
  return value.replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<").replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ").trim().slice(0, 12000);
}

function words(value: string) {
  return new Set((value.toLowerCase().match(/[a-z][a-z0-9+#.-]{2,}/g) ?? [])
    .filter(word => !["with", "from", "that", "this", "your", "you", "the", "and", "for", "our", "are", "will", "can", "all", "job", "role", "work", "team", "who", "what", "how", "not", "has", "have", "their", "they", "about", "into", "years", "year", "more", "than", "who", "any"].includes(word)));
}

function normalize(source: string, raw: FeedJob) {
  const title = (raw.title ?? raw.position ?? "").trim();
  const url = (raw.url ?? raw.job_url ?? "").trim();
  if (!title || !/^https:\/\//i.test(url)) return null;
  const description = cleanHtml(raw.description ?? "");
  const tags = Array.isArray(raw.tags) ? raw.tags : typeof raw.tags === "string" ? raw.tags.split(",") : [];
  const location = (raw.location ?? raw.candidate_required_location ?? "").trim();
  const remote = source === "Remotive" || raw.remote === true || /remote|worldwide|anywhere/i.test(location);
  const typeText = [...(raw.job_types ?? []), raw.job_type ?? "", raw.category ?? ""].join(" ").toLowerCase();
  const opportunityType = /contract|freelance|temporary/i.test(typeText) ? "contract" : "job";
  const externalId = String(raw.slug ?? raw.id ?? url).slice(0, 240);
  const published = raw.created_at ? new Date(raw.created_at * 1000).toISOString()
    : raw.publication_date ? new Date(raw.publication_date).toISOString() : null;
  return {
    title: title.slice(0, 500),
    organisation_name: (raw.company_name ?? raw.company ?? "").slice(0, 240) || null,
    summary: description.slice(0, 5000) || null,
    location: location.slice(0, 240) || null,
    remote_allowed: remote,
    source_name: source,
    source_url: url,
    canonical_url: url,
    external_id: externalId,
    opportunity_type: opportunityType,
    tags: tags.map(tag => String(tag).slice(0, 80)).slice(0, 30),
    published_at: published,
    description,
  };
}

async function getFeed(source: typeof SOURCES[number]): Promise<FeedJob[]> {
  const response = await fetch(source.url, {
    headers: { "accept": "application/json", "user-agent": "CareerPilotAI/1.0 (opportunity discovery; source attribution enabled)" },
    cache: "no-store",
    signal: AbortSignal.timeout(18000)
  });
  if (!response.ok) throw new Error(`${source.name} returned HTTP ${response.status}`);
  const body: unknown = await response.json();
  if (source.name === "Remote OK") return Array.isArray(body) ? body.slice(1) as FeedJob[] : [];
  if (source.name === "Arbeitnow") {
    const data = (body as { data?: FeedJob[] }).data;
    return Array.isArray(data) ? data : [];
  }
  const jobs = (body as { jobs?: FeedJob[] }).jobs;
  return Array.isArray(jobs) ? jobs : [];
}

function calculateMatch(job: ReturnType<typeof normalize>, evidence: Evidence[]) {
  if (!job) return { score: null, reasoning: "Not scored: source record is incomplete." };
  const trusted = evidence.filter(item =>
    ["document_verified", "third_party_confirmed", "publicly_listed"].includes(item.verification_status)
    && item.verification_status !== "excluded"
  );
  const provisional = evidence.filter(item => item.verification_status === "user_reported");
  const profileTerms = new Set(trusted.flatMap(item => [...words(item.claim), ...words(item.category)]));
  if (profileTerms.size === 0) {
    return {
      score: null,
      reasoning: `Not scored: no independently supported skills or experience claims are available yet. ${provisional.length} user-reported claims remain provisional and are not treated as verified.`
    };
  }
  const jobTerms = words([job.title, job.organisation_name ?? "", job.summary ?? "", ...job.tags].join(" "));
  const matched = [...profileTerms].filter(term => jobTerms.has(term));
  const score = Math.min(100, Math.round(matched.length / Math.max(4, Math.min(profileTerms.size, 12)) * 100));
  const evidenceNote = trusted.length + " evidence-backed claims considered";
  return {
    score,
    reasoning: matched.length
      ? `Keyword overlap: ${matched.slice(0, 8).join(", ")}. Based on ${evidenceNote}; this is a relevance signal, not proof of eligibility.`
      : `No direct keyword overlap found in ${evidenceNote}. Eligibility and employer requirements still need manual review.`
  };
}

export async function POST() {
  const supabase = await createClient();
  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError || !auth.user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const { data: profile, error: profileError } = await supabase
    .from("career_master_profiles")
    .select("id,full_name,preferred_positioning,professional_summary,search_market,opportunity_priority,profile_data")
    .maybeSingle();
  if (profileError) return NextResponse.json({ error: "Could not securely load Career Identity." }, { status: 500 });
  if (!profile) return NextResponse.json({ error: "Create your Career Identity before discovery." }, { status: 409 });

  const { data: evidenceRows, error: evidenceError } = await supabase
    .from("career_profile_evidence")
    .select("category,claim,verification_status")
    .eq("profile_id", profile.id);
  if (evidenceError) return NextResponse.json({ error: "Could not load profile evidence." }, { status: 500 });
  const evidence = (evidenceRows ?? []) as Evidence[];

  const results = await Promise.allSettled(SOURCES.map(async source => ({ source, jobs: await getFeed(source) })));
  const sourceStats: { source: string; fetched: number; saved: number; error?: string }[] = [];
  let inserted = 0;
  let updated = 0;

  for (const result of results) {
    if (result.status === "rejected") {
      sourceStats.push({ source: "Unavailable source", fetched: 0, saved: 0, error: result.reason instanceof Error ? result.reason.message : "Source unavailable" });
      continue;
    }
    const { source, jobs } = result.value;
    let saved = 0;
    for (const raw of jobs.slice(0, 250)) {
      const item = normalize(source.name, raw);
      if (!item) continue;
      const match = calculateMatch(item, evidence);
      const existing = await supabase.from("opportunity_records").select("id")
        .eq("owner_id", auth.user.id).eq("source_name", source.name).eq("external_id", item.external_id).maybeSingle();
      if (existing.error) continue;

      const record = {
        owner_id: auth.user.id,
        title: item.title,
        summary: item.summary,
        opportunity_type: item.opportunity_type,
        organisation_name: item.organisation_name,
        location: item.location,
        remote_allowed: item.remote_allowed,
        source_name: item.source_name,
        source_url: item.source_url,
        canonical_url: item.canonical_url,
        external_id: item.external_id,
        eligibility: { status: "unknown", note: "Eligibility has not been verified against the original listing." },
        requirements: { tags: item.tags, source_description: item.description.slice(0, 4000) },
        tags: item.tags,
        score: match.score,
        score_reasoning: match.reasoning,
        status: "new",
        priority: "normal",
        last_verified_at: new Date().toISOString(),
        metadata: { provider_published_at: item.published_at, discovery_source: source.name, attribution_required: true }
      };

      let opportunityId = existing.data?.id as string | undefined;
      if (opportunityId) {
        const { error } = await supabase.from("opportunity_records").update(record)
          .eq("id", opportunityId).eq("owner_id", auth.user.id);
        if (error) continue;
        updated++;
      } else {
        const { data: created, error } = await supabase.from("opportunity_records")
          .insert(record).select("id").single();
        if (error || !created) continue;
        opportunityId = created.id;
        inserted++;
      }

      await supabase.from("opportunity_sources").insert({
        owner_id: auth.user.id,
        opportunity_id: opportunityId,
        source_name: source.name,
        source_url: item.source_url,
        source_reference: item.external_id,
        raw_excerpt: item.description.slice(0, 1200),
        verification_status: "unverified"
      });
      saved++;
    }
    sourceStats.push({ source: source.name, fetched: jobs.length, saved });
  }

  const { count } = await supabase.from("opportunity_records").select("id", { count: "exact", head: true }).eq("owner_id", auth.user.id);
  return NextResponse.json({
    ok: true,
    profile: { id: profile.id, evidenceClaims: evidence.length, independentlySupportedClaims: evidence.filter(item => ["document_verified", "third_party_confirmed", "publicly_listed"].includes(item.verification_status)).length },
    sources: sourceStats,
    inserted,
    updated,
    totalSaved: count ?? 0,
    note: "Discovery currently covers public job and contract feeds. Grants, fellowships, tenders and partnerships are not yet connected. Match scores are transparent keyword relevance signals based only on independently supported evidence; they do not establish eligibility."
  });
}
