import { z } from "zod";

/* -------------------------------------------------------------------------
 * Core principle: every verdict must point to evidence that can be showed.
 * Every check returns a status, a confidence in its own finding, and the
 * records behind it. Partial coverage is a normal state, not an error.
 * ----------------------------------------------------------------------- */

// Status of an individual check (the UI renders all three without breaking)
export const CheckStatus = z.enum(["checked", "not_checked", "not_enough_info"]);

// How sure we are about a specific finding (separate from the claim's status)
export const FindingConfidence = z.enum(["high", "medium", "low"]);

// A pointer to a record that backs a finding
export const Evidence = z.object({
  provider: z.enum([
    "crossref",
    "openalex",
    "pubmed",
    "europepmc",
    "unpaywall",
    "clinicaltrials",
    "semanticscholar",
    "computed", // e.g. our own statistical recalculation
  ]),
  url: z.string().url().optional(),
  note: z.string(), // plain-language description of what this record shows
  retrievedAt: z.string().datetime(),
});

export const CheckResult = z.object({
  status: CheckStatus,
  confidence: FindingConfidence.optional(), // only meaningful when "checked"
  summary: z.string().optional(), // plain language, shown in the UI
  evidence: z.array(Evidence).default([]),
});

/* ------------------------------ Flags -------------------------------- */

export const FlagType = z.enum([
  "retracted",
  "expression_of_concern",
  "upstream_retracted", // depends on retracted work in its citation chain
  "shaky_stats",
  "shared_cohort", // "same study group" in plain language
  "shared_authors",
  "narrow_population",
]);

export const Flag = z.object({
  type: FlagType,
  severity: z.enum(["info", "caution", "serious"]),
  label: z.string(), // short badge text
  explanation: z.string(), // plain-language reason
  confidence: FindingConfidence,
  evidence: z.array(Evidence).default([]),
});

/* ------------------- Source (paper) vs Study (cohort) ------------------ */
// Many Sources can map to one Study. That many-to-one link is the
// independence feature.

export const Source = z.object({
  id: z.string(),
  title: z.string(),
  authors: z.array(z.string()).default([]),
  year: z.number().int().optional(),
  journal: z.string().optional(),
  doi: z.string().optional(),
  pmid: z.string().optional(),
  openalexId: z.string().optional(),
  studyId: z.string().optional(), // undefined = not yet resolved to a study
  designType: z
    .enum(["rct", "cohort", "case_control", "meta_analysis", "review", "animal", "in_vitro", "other", "unknown"])
    .default("unknown"),
  resolved: z.boolean(), // false if the citation couldn't be matched to a real paper
  flags: z.array(Flag).default([]),
  checks: z.object({
    retraction: CheckResult,
    citationChain: CheckResult,
    statistics: CheckResult,
  }),
});

export const Population = z.object({
  description: z.string(), // "Adults 40-65 with type 2 diabetes"
  ageRange: z.string().optional(),
  region: z.string().optional(),
  dosage: z.string().optional(),
});

export const Study = z.object({
  id: z.string(),
  label: z.string(), // human-friendly: "Smith lab trial (2019)"
  registryId: z.string().optional(), // e.g. NCT number
  sourceIds: z.array(z.string()),
  population: Population.optional(),
  linkBasis: z.array(z.enum(["registry_id", "shared_authors", "shared_institution", "text_match"])),
  linkConfidence: FindingConfidence,
});

/* ------------------------------ Claims -------------------------------- */

export const ClaimStatus = z.enum([
  "well_supported",
  "mixed",
  "weak",
  "contradicted",
  "unverifiable",
]);

export const Claim = z.object({
  id: z.string(),
  text: z.string(), // as stated in the AI answer
  status: ClaimStatus,
  reasons: z.array(z.string()).min(1), // never a status without reasons
  sourceIds: z.array(z.string()),
  citationCount: z.number().int(),
  independentStudyCount: z.number().int().nullable(), // null = couldn't determine
  checks: z.object({
    independence: CheckResult,
    applicability: CheckResult,
  }),
});

/* ---------------------------- Report-level ---------------------------- */

export const Applicability = z.object({
  status: CheckStatus,
  mostlyCovers: z.array(Population).default([]),
  mayNotApplyTo: z.array(z.string()).default([]),
});

export const VerdictLevel = z.enum([
  "solid_evidence",
  "partly_supported",
  "thin_or_overlapping",
  "conflicting",
  "cannot_assess",
]);

export const Verdict = z.object({
  level: VerdictLevel,
  headline: z.string(), // "Evidence is thin and mostly from one research group"
  reasons: z.array(z.string()).min(1),
  // Named dimensions so the reasons are part of the headline
  dimensions: z.object({
    sourceReliability: VerdictLevel,
    independence: VerdictLevel,
    applicability: VerdictLevel,
  }),
  coverage: z.object({
    checksRun: z.number().int(),
    checksTotal: z.number().int(),
  }),
});

export const TrustReport = z.object({
  id: z.string(),
  createdAt: z.string().datetime(),
  schemaVersion: z.literal(1),
  input: z.object({
    kind: z.enum(["answer", "question"]),
    text: z.string(),
  }),
  verdict: Verdict,
  claims: z.array(Claim),
  sources: z.array(Source),
  studies: z.array(Study),
  applicability: Applicability,
});

/* ------------------- Job progress (feeds the SSE stream) --------------- */

export const PipelineStep = z.enum([
  "extract_claims",
  "resolve_citations",
  "check_retractions",
  "follow_citation_chain",
  "check_independence",
  "check_statistics",
  "assess_applicability",
  "build_verdict",
]);

export const ProgressEvent = z.object({
  analysisId: z.string(),
  step: PipelineStep,
  state: z.enum(["started", "completed", "skipped", "failed"]),
  message: z.string().optional(), // shown in "show the work" screen
  at: z.string().datetime(),
});

/* ------------------------------ API input ------------------------------ */

export const CreateAnalysisInput = z.object({
  kind: z.enum(["answer", "question"]).default("answer"),
  text: z.string().min(20).max(20000),
});

/* ------------------------------- Types --------------------------------- */

export type TrustReport = z.infer<typeof TrustReport>;
export type Claim = z.infer<typeof Claim>;
export type Source = z.infer<typeof Source>;
export type Study = z.infer<typeof Study>;
export type Flag = z.infer<typeof Flag>;
export type CheckResult = z.infer<typeof CheckResult>;
export type ProgressEvent = z.infer<typeof ProgressEvent>;
export type CreateAnalysisInput = z.infer<typeof CreateAnalysisInput>;